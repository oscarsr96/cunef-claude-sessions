// Question bank for the quiz. Every question has exactly these 7 fields.
const QUESTIONS = [
  {
    topic: "Fundamental definitions",
    difficulty: "easy",
    question: "You pay your tuition fee online and the power goes out right after the charge and before you are assigned your place. Which property guarantees you do not lose your money?",
    options: ["Consistency", "Durability", "Atomicity", "Isolation"],
    correct: 2,
    explanation: "Atomicity: all the operations in the transaction execute, or none of them does. If the second operation fails, the first one is rolled back.",
    source: "p. 37"
  },
  {
    topic: "Fundamental definitions",
    difficulty: "easy",
    question: "According to the notes, what is a database?",
    options: [
      "A program that manages data and protects its integrity",
      "An organized collection of interrelated data, stored in a structured way",
      "A single fact with no context",
      "A set of people, processes, data and technologies"
    ],
    correct: 1,
    explanation: "A database is an organized collection of interrelated data, stored in a structured way to make access, management and updates easier.",
    source: "p. 6"
  },
  {
    topic: "Fundamental definitions",
    difficulty: "medium",
    question: "In one file a customer is written as \"Alberto López\" and in another file as \"A. López\". Which problem of managing data with files is this?",
    options: ["Redundancy", "Dependence", "Limited access", "Inconsistency"],
    correct: 3,
    explanation: "Inconsistency: \"Alberto López\" in one file, \"A. López\" in another. A database avoids it by storing each piece of data only once.",
    source: "p. 28"
  },
  {
    topic: "Fundamental definitions",
    difficulty: "medium",
    question: "A classmate says: \"I installed PostgreSQL, so now I have a database.\" According to the notes, what is wrong with that?",
    options: [
      "PostgreSQL is not a database: it is the program (the DBMS) that manages yours",
      "PostgreSQL is a database, but only for web applications",
      "PostgreSQL is an application, not a DBMS",
      "Nothing: a DBMS and a database are the same thing"
    ],
    correct: 0,
    explanation: "The database is the library and the DBMS is the librarian. PostgreSQL is not a database: it is the program that manages yours.",
    source: "p. 33"
  },
  {
    topic: "Fundamental definitions",
    difficulty: "hard",
    question: "Using only DDL commands, which pair first empties a table without deleting it and then removes the table along with its data?",
    options: ["DELETE, DROP", "TRUNCATE, DROP", "DROP, TRUNCATE", "ALTER, RENAME"],
    correct: 1,
    explanation: "TRUNCATE empties the table without deleting it. DROP removes the table along with its data. (DELETE is DML: it deletes rows.)",
    source: "p. 32"
  },
  {
    topic: "Abstraction levels",
    difficulty: "easy",
    question: "How many levels does the ANSI/SPARC architecture have?",
    options: ["Two", "Four", "Three", "Five"],
    correct: 2,
    explanation: "Three layers: external, conceptual and internal. It is also known as the Three-Schema Architecture.",
    source: "p. 47"
  },
  {
    topic: "Abstraction levels",
    difficulty: "easy",
    question: "Which level shows each user or application only the part of the database it needs?",
    options: ["The internal level", "The conceptual level", "The DBMS catalog", "The external level"],
    correct: 3,
    explanation: "The external level, the users' view: partial views of the database shown to each user or application, each one seeing only what it needs.",
    source: "p. 48"
  },
  {
    topic: "Abstraction levels",
    difficulty: "medium",
    question: "\"Table Alumnos is stored in a file with a B+ tree index on id_alumno.\" At which level is this described?",
    options: ["External level", "Internal level", "Conceptual level", "Application level"],
    correct: 1,
    explanation: "The internal level, the physical view: it specifies what is stored physically, how and where (files, indexes and paths on disk).",
    source: "p. 50"
  },
  {
    topic: "Abstraction levels",
    difficulty: "medium",
    question: "The DBA changes how table Alumnos is stored on disk, and the conceptual schema stays exactly the same. Which independence is at work?",
    options: ["Physical independence", "Logical independence", "Referential integrity", "Concurrent access"],
    correct: 0,
    explanation: "Physical data independence: changes in physical storage do not affect the logical model of the data.",
    source: "p. 98"
  },
  {
    topic: "Abstraction levels",
    difficulty: "hard",
    question: "Which of these says correctly who creates each schema and with what?",
    options: [
      "The programmer creates the internal schema with application development software",
      "The DBA creates the external schemas with the DBMS and the CASE tool",
      "The DBA creates the conceptual schema with the DBMS only",
      "The analyst creates the conceptual schema with a CASE tool"
    ],
    correct: 3,
    explanation: "The analyst creates the conceptual schema with a CASE tool; the DBA creates the internal schema; the programmer creates the external schemas.",
    source: "p. 51"
  },
  {
    topic: "Internal schema and file organization",
    difficulty: "easy",
    question: "In the data hierarchy of the notes (database, file, record, field, byte), a record is made up of many...",
    options: ["Files", "Blocks", "Fields", "Databases"],
    correct: 2,
    explanation: "A database is made up of files, a file of records, a record of fields, and a field of bytes.",
    source: "p. 54"
  },
  {
    topic: "Internal schema and file organization",
    difficulty: "easy",
    question: "Which file organization uses a function to compute where each record goes?",
    options: ["Heap", "Hash", "Sequential", "ISAM"],
    correct: 1,
    explanation: "Hash: a hash function computes the bucket address from the record's key, in constant time.",
    source: "p. 66"
  },
  {
    topic: "Internal schema and file organization",
    difficulty: "medium",
    question: "Which of these storage media is volatile, that is, loses its data when the power goes off?",
    options: ["RAM", "The hard disk (HDD)", "The solid-state drive (SSD)", "A file stored on disk"],
    correct: 0,
    explanation: "Volatile means lost without power (RAM); non-volatile means preserved (the disk).",
    source: "p. 58"
  },
  {
    topic: "Internal schema and file organization",
    difficulty: "medium",
    question: "Which file organization suits a very large database where you often search by range, for example surnames that start with \"Gar\"?",
    options: ["Heap", "Hash", "Sequential", "ISAM"],
    correct: 3,
    explanation: "ISAM: it searches by range and by pattern (surnames \"Gar...\") and handles large databases. Use it for very large databases with range searches.",
    source: "p. 69"
  },
  {
    topic: "Internal schema and file organization",
    difficulty: "hard",
    question: "A magnetic disk (HDD) has a seek time of 10 ms. About how much disk time do 100,000 random queries take, each reading one 2 KB record?",
    options: [
      "About 10 seconds",
      "About 1,000 seconds",
      "About 3,600 seconds",
      "About 100,000 seconds"
    ],
    correct: 1,
    explanation: "One query takes about 10 ms (10.025 ms), so 100,000 x 10 ms = 1,000 s of disk time, 28% of the 3,600 s in an hour.",
    source: "p. 62"
  },
  {
    topic: "Data modeling life cycle",
    difficulty: "easy",
    question: "Which phase of the cycle produces the entity-relationship diagram (ERD)?",
    options: ["Requirements", "Physical design", "Conceptual design", "Monitoring"],
    correct: 2,
    explanation: "Conceptual design: it identifies the main concepts (entities) and how they connect (relationships), ignoring the technology. Its deliverable is the ERD or UML class diagrams.",
    source: "p. 79"
  },
  {
    topic: "Data modeling life cycle",
    difficulty: "easy",
    question: "What is the deliverable of the Requirements phase?",
    options: [
      "An entity-relationship diagram",
      "A requirements specification document and a glossary of terms",
      "A SQL script ready to run",
      "Monitoring tools and KPIs"
    ],
    correct: 1,
    explanation: "Requirements: you interview users and managers and collect forms and reports. The deliverable is the requirements specification document and glossary of terms.",
    source: "p. 79"
  },
  {
    topic: "Data modeling life cycle",
    difficulty: "medium",
    question: "In which phase do you choose exact data types (such as VARCHAR and INT), indexes and file organization for a specific DBMS?",
    options: ["Conceptual design", "Requirements", "Implementation", "Physical design"],
    correct: 3,
    explanation: "Physical design: you adapt the logical model to the specific DBMS, with exact data types, indexes for performance and file organization. The deliverable is a SQL script (DDL) ready to run.",
    source: "p. 79"
  },
  {
    topic: "Data modeling life cycle",
    difficulty: "medium",
    question: "What is the order of the steps in \"From reality to disk\"?",
    options: [
      "Reality, requirements, conceptual design, logical design, physical design",
      "Reality, conceptual design, requirements, physical design, logical design",
      "Requirements, reality, logical design, conceptual design, physical design",
      "Reality, requirements, logical design, conceptual design, physical design"
    ],
    correct: 0,
    explanation: "Modeling steps down through abstraction levels: you start at the business and end at the disk. Each level produces a schema that is the input to the next.",
    source: "p. 78"
  },
  {
    topic: "Data modeling life cycle",
    difficulty: "hard",
    question: "Why does the logical design not appear as a phase of its own in the five-phase table?",
    options: [
      "Because it is the same thing as the conceptual design",
      "Because it is done by the end users, not by the team",
      "Because it is embedded in phase 3: it is the starting point that gets adapted to the DBMS",
      "Because it is not needed when you use a relational DBMS"
    ],
    correct: 2,
    explanation: "The logical design does not appear as a phase of its own because it is embedded in phase 3: it is the starting point that gets adapted to the DBMS.",
    source: "p. 79"
  },
  {
    topic: "Test question",
    difficulty: "easy",
    question: "Which move asks you to reproduce a failure before touching the code?",
    options: ["ASK", "READ", "DEBUG", "VERIFY"],
    correct: "2",
    explanation: "DEBUG: first make the failure visible; only then ask for the cause and the fix.",
    source: "Session 4 · DEBUG block"
  }
];
