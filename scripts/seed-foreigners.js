const path = require('path');
const dbPath = path.join(process.cwd(), 'database', 'sgai.db');
const db = require('better-sqlite3')(dbPath);

console.log('--- SEEDING FOREIGNERS ---');

try {
    // Get non-Peru countries
    const countries = db.prepare("SELECT id_pais FROM paises WHERE id_pais != 'PAIS-0001'").all();

    if (countries.length === 0) {
        console.log('No foreign countries found.');
        process.exit(1);
    }

    // Get random people (approx 5% of population)
    const people = db.prepare("SELECT id_persona FROM personas WHERE id_pais = 'PAIS-0001' ORDER BY RANDOM() LIMIT 50").all();

    console.log(`Converting ${people.length} people to foreigners...`);

    const updateStmt = db.prepare("UPDATE personas SET id_pais = ? WHERE id_persona = ?");

    db.transaction(() => {
        for (const person of people) {
            const randomCountry = countries[Math.floor(Math.random() * countries.length)];
            updateStmt.run(randomCountry.id_pais, person.id_persona);
        }
    })();

    // Update 'es_internacional' flag for students if any of these people are students
    db.prepare(`
        UPDATE estudiantes 
        SET es_internacional = 1 
        WHERE id_persona IN (SELECT id_persona FROM personas WHERE id_pais != 'PAIS-0001')
    `).run();

    console.log('Done!');

    const stats = db.prepare(`
        SELECT pa.nombre, COUNT(*) as count 
        FROM personas p 
        JOIN paises pa ON p.id_pais = pa.id_pais 
        WHERE p.id_pais != 'PAIS-0001' 
        GROUP BY pa.nombre
    `).all();

    console.table(stats);

} catch (err) {
    console.error(err);
}
