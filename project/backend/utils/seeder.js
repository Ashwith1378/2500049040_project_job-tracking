const User = require('../models/User');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const Reminder = require('../models/Reminder');

const seedDemoData = async () => {
  try {
    const existingUser = await User.findOne({ email: 'alex@example.com' });
    if (existingUser) {
      return; // Already seeded
    }

    console.log('[Seeder] Creating demo user alex@example.com...');
    const user = await User.create({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      password: 'password123',
    });

    console.log('[Seeder] Seeding initial job applications...');
    const sampleApps = [
      {
        userId: user._id,
        companyName: 'Google',
        jobTitle: 'Senior Frontend Engineer',
        jobUrl: 'https://careers.google.com/jobs/1234',
        location: 'Mountain View, CA',
        workMode: 'Hybrid',
        employmentType: 'Full-time',
        salary: '$180,000 - $250,000',
        applicationDate: new Date('2026-09-15'),
        status: 'Interview',
        recruiterName: 'Sarah Chen',
        recruiterEmail: 'sarah.chen@google.com',
        notes: 'Technical phone screen scheduled. System design and behavioral rounds next.',
        followUpDate: new Date('2026-10-05'),
        interviewDate: new Date('2026-10-08'),
        source: 'Company Website',
      },
      {
        userId: user._id,
        companyName: 'Microsoft',
        jobTitle: 'Full Stack Developer',
        jobUrl: 'https://careers.microsoft.com/jobs/5678',
        location: 'Redmond, WA',
        workMode: 'Hybrid',
        employmentType: 'Full-time',
        salary: '$160,000 - $220,000',
        applicationDate: new Date('2026-09-18'),
        status: 'Applied',
        recruiterName: 'James Wilson',
        recruiterEmail: 'jwilson@microsoft.com',
        notes: 'Applied through college alumni referral.',
        followUpDate: new Date('2026-10-02'),
        interviewDate: null,
        source: 'Referral',
      },
      {
        userId: user._id,
        companyName: 'Stripe',
        jobTitle: 'Software Engineer',
        jobUrl: 'https://stripe.com/jobs/9012',
        location: 'San Francisco, CA',
        workMode: 'Remote',
        employmentType: 'Full-time',
        salary: '$170,000 - $230,000',
        applicationDate: new Date('2026-09-20'),
        status: 'In Review',
        recruiterName: 'Emily Roberts',
        recruiterEmail: 'eroberts@stripe.com',
        notes: 'Passed initial screening. Awaiting technical challenge.',
        followUpDate: new Date('2026-10-03'),
        interviewDate: null,
        source: 'LinkedIn',
      },
      {
        userId: user._id,
        companyName: 'Netflix',
        jobTitle: 'UI Engineer',
        jobUrl: 'https://jobs.netflix.com/3456',
        location: 'Los Gatos, CA',
        workMode: 'On-site',
        employmentType: 'Full-time',
        salary: '$200,000 - $300,000',
        applicationDate: new Date('2026-09-10'),
        status: 'Offer',
        recruiterName: 'Michael Park',
        recruiterEmail: 'mpark@netflix.com',
        notes: 'Offer letter received! Reviewing compensation structure.',
        followUpDate: null,
        interviewDate: new Date('2026-09-25'),
        source: 'Company Website',
      },
      {
        userId: user._id,
        companyName: 'Amazon',
        jobTitle: 'Frontend Developer',
        jobUrl: 'https://amazon.jobs/7890',
        location: 'Seattle, WA',
        workMode: 'Hybrid',
        employmentType: 'Full-time',
        salary: '$150,000 - $210,000',
        applicationDate: new Date('2026-09-05'),
        status: 'Rejected',
        recruiterName: 'Lisa Thompson',
        recruiterEmail: 'lthompson@amazon.com',
        notes: 'Position closed internally.',
        followUpDate: null,
        interviewDate: new Date('2026-09-20'),
        source: 'LinkedIn',
      },
      {
        userId: user._id,
        companyName: 'Meta',
        jobTitle: 'Product Engineer',
        jobUrl: 'https://metacareers.com/6789',
        location: 'Menlo Park, CA',
        workMode: 'Hybrid',
        employmentType: 'Full-time',
        salary: '$185,000 - $260,000',
        applicationDate: new Date('2026-09-12'),
        status: 'Interview',
        recruiterName: 'David Kim',
        recruiterEmail: 'dkim@meta.com',
        notes: 'Technical round 2 scheduled.',
        followUpDate: null,
        interviewDate: new Date('2026-10-10'),
        source: 'Referral',
      },
    ];

    const createdApps = await Application.insertMany(sampleApps);

    // Seed sample interview
    const googleApp = createdApps.find(a => a.companyName === 'Google');
    if (googleApp) {
      await Interview.create({
        userId: user._id,
        applicationId: googleApp._id,
        company: 'Google',
        jobTitle: 'Senior Frontend Engineer',
        interviewDate: new Date('2026-10-08'),
        interviewTime: '10:00 AM',
        interviewType: 'Technical',
        round: 'Round 2 - Architecture',
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        notes: 'Review system design concepts and performance optimizations.',
        status: 'upcoming',
      });
    }

    // Seed sample reminder
    const msApp = createdApps.find(a => a.companyName === 'Microsoft');
    if (msApp) {
      await Reminder.create({
        userId: user._id,
        applicationId: msApp._id,
        company: 'Microsoft',
        jobTitle: 'Full Stack Developer',
        title: 'Follow up with recruiter James Wilson',
        reminderDate: new Date('2026-10-02'),
        description: 'Ask about application status after internal referral submission.',
        completed: false,
      });
    }

    console.log('[Seeder] Demo data successfully seeded!');
  } catch (err) {
    console.warn('[Seeder] Note: seed skipped or error:', err.message);
  }
};

module.exports = seedDemoData;
