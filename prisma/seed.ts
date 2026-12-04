import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { seedComments, seedPosts } from "./seed-data";

// Run with: npx prisma db seed
// Wipes the database and fills it with test accounts, the 16 posts from Assignment 3,
// tags, comments, bookmarks and contact messages.

const prisma = new PrismaClient();

type SeedUser = { name: string; email: string; password: string; role: Role; bio?: string };

const testUsers: SeedUser[] = [
  { name: "Site Admin", email: "admin@test.com", password: "Admin@123", role: "ADMIN", bio: "Keeps DevNotes running." },
  { name: "Test User", email: "user@test.com", password: "User@123", role: "USER" },
  { name: "Ayesha Khan", email: "author@test.com", password: "Author@123", role: "AUTHOR", bio: "Writes about React and CSS." },
];

// The other writers from Assignment 3 become AUTHOR accounts too.
const otherAuthors = ["Bilal Ahmed", "Sara Malik", "Usman Tariq", "Hira Javed"];

// The commenters from Assignment 3 become normal USER accounts.
const commenters = ["Hamza", "Fatima", "Ali", "Zainab", "Omar", "Noor", "Saad"];

function emailFor(name: string): string {
  return `${name.toLowerCase().replace(/\s+/g, ".")}@devnotes.dev`;
}

async function main() {
  console.log("Clearing old data...");
  await prisma.comment.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.post.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();

  console.log("Creating users...");
  const allUsers: SeedUser[] = [
    ...testUsers,
    ...otherAuthors.map((name) => ({ name, email: emailFor(name), password: "Author@123", role: "AUTHOR" as Role })),
    ...commenters.map((name) => ({ name, email: emailFor(name), password: "User@123", role: "USER" as Role })),
  ];

  const userIdByName = new Map<string, string>();
  for (const user of allUsers) {
    const created = await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        passwordHash: await bcrypt.hash(user.password, 10),
      },
      select: { id: true },
    });
    userIdByName.set(user.name, created.id);
  }

  console.log("Creating tags...");
  const tagNames = [...new Set(seedPosts.flatMap((post) => post.tags))].sort();
  for (const name of tagNames) {
    await prisma.tag.create({ data: { name } });
  }

  console.log("Creating posts...");
  const postIdBySlug = new Map<string, string>();
  for (const post of seedPosts) {
    const authorId = userIdByName.get(post.author);
    if (!authorId) throw new Error(`Unknown author ${post.author}`);
    const created = await prisma.post.create({
      data: {
        slug: post.id,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content.join("\n\n"),
        coverImage: post.image,
        readTime: post.readTime,
        published: true,
        createdAt: new Date(`${post.date}T09:00:00Z`),
        author: { connect: { id: authorId } },
        tags: { connect: post.tags.map((name) => ({ name })) },
      },
      select: { id: true },
    });
    postIdBySlug.set(post.id, created.id);
  }

  // One draft so the "published" flag can be shown in the demo.
  await prisma.post.create({
    data: {
      slug: "draft-react-server-components",
      title: "Draft: React Server Components in Depth",
      excerpt: "An unfinished draft that only its author and admins can see.",
      content:
        "This post is still being written. Server Components run only on the server, so they can read the database directly and send finished HTML to the browser.",
      coverImage: "/images/react-19-features.png",
      readTime: 1,
      published: false,
      author: { connect: { id: userIdByName.get("Ayesha Khan")! } },
      tags: { connect: [{ name: "React" }] },
    },
  });

  console.log("Creating comments...");
  for (const comment of seedComments) {
    await prisma.comment.create({
      data: {
        text: comment.text,
        createdAt: new Date(`${comment.date}T12:00:00Z`),
        updatedAt: new Date(`${comment.date}T12:00:00Z`),
        post: { connect: { id: postIdBySlug.get(comment.postId)! } },
        author: { connect: { id: userIdByName.get(comment.name)! } },
      },
    });
  }
  const testUserId = userIdByName.get("Test User")!;
  for (const [slug, text] of [
    ["react-19-features", "Great overview, the Actions part helped me with my project."],
    ["password-security", "Bcrypt vs argon2 would be a nice follow-up post."],
  ]) {
    await prisma.comment.create({
      data: { text, post: { connect: { id: postIdBySlug.get(slug)! } }, author: { connect: { id: testUserId } } },
    });
  }

  console.log("Creating bookmarks...");
  await prisma.user.update({
    where: { id: testUserId },
    data: {
      bookmarkedPosts: {
        connect: ["react-19-features", "nextjs-app-router", "docker-basics"].map((slug) => ({ id: postIdBySlug.get(slug)! })),
      },
    },
  });

  console.log("Creating contact messages...");
  await prisma.contactMessage.createMany({
    data: [
      { name: "Test User", email: "user@test.com", subject: "Suggest a topic", message: "Could you write about Prisma with MongoDB?", userId: testUserId },
      { name: "Visitor", email: "visitor@example.com", subject: "Report a mistake", message: "There is a typo in the Docker basics post." },
    ],
  });

  const counts = {
    users: await prisma.user.count(),
    posts: await prisma.post.count(),
    tags: await prisma.tag.count(),
    comments: await prisma.comment.count(),
    messages: await prisma.contactMessage.count(),
  };
  console.log("Seed finished:", counts);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
