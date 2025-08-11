import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import redisService from '../src/services/redisService';
import { Donation } from '../src/types';

// Load environment variables
dotenv.config();

const SAMPLE_DONORS = [
  'Alice Johnson',
  'Bob Smith',
  'Carol Williams',
  'David Brown',
  'Emma Davis',
  'Frank Miller',
  'Grace Wilson',
  'Henry Moore',
  'Ivy Taylor',
  'Jack Anderson',
  'Kate Thomas',
  'Liam Jackson',
  'Mia White',
  'Noah Harris',
  'Olivia Martin',
  'Paul Thompson',
  'Quinn Garcia',
  'Ruby Martinez',
  'Sam Robinson',
  'Tina Clark',
];

const SAMPLE_MESSAGES = [
  'Keep up the great work!',
  'Happy to support this cause',
  'For a better tomorrow',
  'Every bit helps!',
  'Proud to contribute',
  'Making a difference together',
  'Hope this helps',
  'Supporting the mission',
  'Count me in!',
  'For the community',
  '',
  '',
  '', // Some donations without messages
];

async function generateRandomDonation(): Promise<Donation> {
  const donorName = SAMPLE_DONORS[Math.floor(Math.random() * SAMPLE_DONORS.length)];
  const amount = Math.round((Math.random() * 500 + 5) * 100) / 100; // $5 to $505
  const message = SAMPLE_MESSAGES[Math.floor(Math.random() * SAMPLE_MESSAGES.length)];
  
  // Generate timestamps over the last 7 days
  const now = Date.now();
  const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);
  const timestamp = sevenDaysAgo + Math.random() * (now - sevenDaysAgo);

  return {
    id: uuidv4(),
    donorId: donorName.toLowerCase().replace(/\s+/g, '_'),
    donorName,
    amount,
    message: message || undefined,
    timestamp: Math.floor(timestamp),
  };
}

async function seedDatabase() {
  console.log('🌱 Starting database seeding...');

  try {
    // Generate 100-200 random donations
    const numDonations = Math.floor(Math.random() * 100) + 100;
    console.log(`📊 Generating ${numDonations} donations...`);

    const donations: Donation[] = [];
    for (let i = 0; i < numDonations; i++) {
      donations.push(await generateRandomDonation());
    }

    // Sort by timestamp to maintain chronological order
    donations.sort((a, b) => a.timestamp - b.timestamp);

    // Add donations to Redis
    console.log('💾 Adding donations to Redis...');
    for (const donation of donations) {
      await redisService.addDonation(donation);
      
      // Add small delay to avoid overwhelming Redis
      if (donations.indexOf(donation) % 10 === 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    // Display summary
    const leaderboard = await redisService.getLeaderboard(10);
    const totalDonations = await redisService.getTotalDonations();

    console.log('\n✅ Seeding completed successfully!');
    console.log(`📈 Total donations: $${totalDonations.toFixed(2)}`);
    console.log(`👥 Number of donors: ${leaderboard.length}`);
    console.log('\n🏆 Top 5 Donors:');
    
    leaderboard.slice(0, 5).forEach((entry, index) => {
      console.log(`${index + 1}. ${entry.donorName}: $${entry.totalAmount.toFixed(2)}`);
    });

    console.log('\n🚀 You can now start the frontend and see the data!');
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }

  process.exit(0);
}

// Run seeding
seedDatabase();
