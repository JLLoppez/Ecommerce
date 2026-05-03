import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ── Users ──────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@luxestore.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@luxestore.com', password: adminHash, role: 'ADMIN' },
  });
  await prisma.cart.upsert({ where: { userId: admin.id }, update: {}, create: { userId: admin.id } });

  const userHash = await bcrypt.hash('User1234!', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@luxestore.com' },
    update: {},
    create: { name: 'Demo User', email: 'demo@luxestore.com', password: userHash },
  });
  await prisma.cart.upsert({ where: { userId: user.id }, update: {}, create: { userId: user.id } });

  // ── Categories ─────────────────────────────────────────────────────────────
  const [electronics, clothing, digital, home] = await Promise.all([
    prisma.category.upsert({ where: { slug: 'electronics' }, update: {}, create: { name: 'Electronics', slug: 'electronics' } }),
    prisma.category.upsert({ where: { slug: 'clothing' },    update: {}, create: { name: 'Clothing',    slug: 'clothing' } }),
    prisma.category.upsert({ where: { slug: 'digital-goods' }, update: {}, create: { name: 'Digital Goods', slug: 'digital-goods' } }),
    prisma.category.upsert({ where: { slug: 'home-garden' }, update: {}, create: { name: 'Home & Garden', slug: 'home-garden' } }),
  ]);

  // ── Products ───────────────────────────────────────────────────────────────
  const products = [
    {
      name: 'Wireless Noise-Cancelling Headphones',
      description: 'Premium audio experience with 30-hour battery life and adaptive noise cancellation.',
      price: 2499.99, stock: 50, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
      categoryId: electronics.id, featured: true,
    },
    {
      name: 'Mechanical Keyboard Pro',
      description: 'Tactile switches, RGB backlighting, and PBT keycaps for the ultimate typing experience.',
      price: 1899.99, stock: 30, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=600',
      categoryId: electronics.id, featured: false,
    },
    {
      name: '4K Webcam Ultra',
      description: 'Crystal-clear 4K video, auto-focus, and built-in ring light for professional video calls.',
      price: 1299.99, stock: 25, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1587826080692-f439cd0b70a1?w=600',
      categoryId: electronics.id, featured: true,
    },
    {
      name: 'Premium Cotton Hoodie',
      description: 'Heavyweight 400gsm cotton blend. Oversized fit with kangaroo pocket.',
      price: 699.99, stock: 100, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=600',
      categoryId: clothing.id, featured: false,
    },
    {
      name: 'Leather Crossbody Bag',
      description: 'Genuine full-grain leather with adjustable strap, brass hardware, and waterproof lining.',
      price: 1599.99, stock: 20, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600',
      categoryId: clothing.id, featured: true,
    },
    {
      name: 'UI Design System Pack',
      description: 'Complete Figma design system with 500+ components, 20 page templates, and design tokens.',
      price: 399.99, stock: 999, type: 'DIGITAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=600',
      fileUrl: 'https://example.com/downloads/ui-system.zip',
      categoryId: digital.id, featured: true,
    },
    {
      name: 'Full-Stack Starter Kit',
      description: 'Production-ready Next.js + Prisma + TypeScript boilerplate with auth, payments, and CI/CD.',
      price: 599.99, stock: 999, type: 'DIGITAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600',
      fileUrl: 'https://example.com/downloads/starter.zip',
      categoryId: digital.id, featured: false,
    },
    {
      name: 'Ceramic Plant Pot Set',
      description: 'Set of 3 handcrafted ceramic pots in matte earth tones. Drainage holes included.',
      price: 349.99, stock: 60, type: 'PHYSICAL' as const,
      imageUrl: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600',
      categoryId: home.id, featured: false,
    },
  ];

  for (const p of products) {
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    await prisma.product.upsert({
      where: { slug },
      update: {},
      create: { ...p, slug },
    });
  }

  console.log('✅ Seed complete');
  console.log('   Admin: admin@luxestore.com / Admin123!');
  console.log('   User:  demo@luxestore.com  / User1234!');
}

main().catch(console.error).finally(() => prisma.$disconnect());
