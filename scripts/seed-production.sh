#!/bin/bash
# Production database seeding script
# This script seeds the production Convex database with the AutoCrew demo project

echo "🌱 Seeding production Convex database..."
echo ""

# Run the seed command targeting production deployment
npx convex run seed:seedDatabase --prod

echo ""
echo "✅ Production database seeded successfully!"
echo ""
echo "📝 NEXT STEPS:"
echo "   The AutoCrew project has been created with demo data."
echo "   When the first user signs up, they will automatically become the owner."
echo ""
echo "   Alternatively, to manually link a specific user:"
echo "   1. Sign up as a user in production"
echo "   2. Get the userId from Convex dashboard (Data tab → users table)"
echo "   3. Run: npx convex run admin:linkSeedProjectToUser '{\"userId\":\"[user-id]\"}' --prod"
echo ""
