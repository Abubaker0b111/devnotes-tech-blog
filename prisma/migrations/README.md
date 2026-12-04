# Why there are no SQL migration files here

This project uses **MongoDB** (as required by the project's stack and checklist).
Prisma Migrate (`prisma migrate dev`) only works with SQL databases; for MongoDB
Prisma does not create migration files. Instead the schema is applied with:

```bash
npx prisma db push
```

`db push` creates the collections and the unique indexes/indexes defined in
`prisma/schema.prisma` (for example the unique `User.email`, `Post.slug` and `Tag.name`).
The schema file is the single source of truth and is committed to Git, so every
member and the grader get exactly the same database structure.
