import type {
  AppNotification,
  Dashboard,
  FestivalEvent,
  PointActivity,
  Results,
  ScheduleDay,
  Session,
  StoreItem,
  Venue,
} from './types';

export const demoTransactions: Session['transactions'] = [];

export const demoSession: Session = {
  id: 'demo-participant',
  name: 'Midlaj Thonikkadavan',
  jamiaId: '2025JM122',
  campus: 'Baithullzza',
  points: 0,
  claimed: [],
  registered: ['p-2'],
  readNotifications: [],
  transactions: demoTransactions,
};

export const demoDashboard: Dashboard = {
  earned: 0,
  redeemed: 0,
  nextEvent: { title: 'Expert Talk 02', time: '10:30 AM', venue: 'Main Hall' },
};

export const demoSchedule: ScheduleDay[] = [
  {
    id: 'day-1',
    label: 'Day 1',
    date: 'Fri, 20 Nov',
    events: [
      { id: 'p-1', title: 'Inauguration & Recitation', category: 'Ceremony', venue: 'Main Ground', start: '09:00', end: '10:00', registered: false },
      { id: 'p-2', title: 'Expert Talk 01', category: 'Talk', venue: 'Main Hall', start: '10:30', end: '11:30', speaker: 'Sh. Abdul Fathah K A', registered: true },
      { id: 'p-3', title: 'Quran Competition', category: 'Competition', venue: 'Seminar Hall', start: '14:00', end: '16:00', registered: false },
      { id: 'p-4', title: 'Urse Ajmer', category: 'Spiritual', venue: 'Courtyard', start: '16:30', end: '18:00', registered: false },
    ],
  },
  {
    id: 'day-2',
    label: 'Day 2',
    date: 'Sat, 21 Nov',
    events: [
      { id: 'p-5', title: 'Koomu Talks', category: 'Talk', venue: 'Main Hall', start: '10:00', end: '11:00', registered: false },
      { id: 'p-6', title: 'Glocal VR Experience', category: 'Expo', venue: 'Expo Block', start: '11:30', end: '13:00', registered: false },
      { id: 'p-7', title: 'Naat Competition', category: 'Competition', venue: 'Seminar Hall', start: '15:00', end: '17:00', registered: false },
      { id: 'p-8', title: 'Cultural Night', category: 'Cultural', venue: 'Main Ground', start: '19:00', end: '21:00', registered: false },
    ],
  },
  {
    id: 'day-3',
    label: 'Day 3',
    date: 'Sun, 22 Nov',
    events: [
      { id: 'p-9', title: 'Expert Covos (01)', category: 'Talk', venue: 'Main Hall', start: '10:00', end: '11:30', registered: false },
      { id: 'p-10', title: 'Quiz Finale', category: 'Competition', venue: 'Seminar Hall', start: '13:00', end: '14:30', registered: false },
      { id: 'p-11', title: 'Expo Walk', category: 'Expo', venue: 'Expo Block', start: '15:00', end: '17:00', registered: false },
      { id: 'p-12', title: 'Valedictory', category: 'Ceremony', venue: 'Main Ground', start: '18:00', end: '19:30', registered: false },
    ],
  },
];

export const demoResults: Results = {
  groups: [
    { rank: 1, name: 'Manzil House', score: 480, detail: '12 events' },
    { rank: 2, name: 'Noor House', score: 425, detail: '11 events' },
    { rank: 3, name: 'Hikma House', score: 390, detail: '10 events' },
    { rank: 4, name: 'Sunnah House', score: 310, detail: '9 events' },
    { rank: 5, name: 'Rihla House', score: 275, detail: '8 events' },
  ],
  individuals: [
    { rank: 1, name: 'Ahammed Rifas', score: 195, detail: 'Jamia 2021JM044' },
    { rank: 2, name: 'Fathima Noora', score: 182, detail: 'Jamia 2022JM118' },
    { rank: 3, name: 'Anas Kabeer', score: 168, detail: 'Jamia 2020JM010' },
    { rank: 4, name: 'Yusuf Ameen', score: 151, detail: 'Jamia 2023JM007' },
    { rank: 5, name: 'Amina Shahida', score: 140, detail: 'Jamia 2021JM092' },
  ],
};

export const demoVenues: Venue[] = [
  { id: 'v-1', name: 'Main Ground', label: 'A', x: 48, y: 68, note: 'Inauguration · Cultural Night' },
  { id: 'v-2', name: 'Main Hall', label: 'B', x: 30, y: 42, note: 'Expert talks' },
  { id: 'v-3', name: 'Seminar Hall', label: 'C', x: 70, y: 30, note: 'Competitions' },
  { id: 'v-4', name: 'Expo Block', label: 'D', x: 72, y: 62, note: 'Glocal VR & stalls' },
  { id: 'v-5', name: 'Courtyard', label: 'E', x: 22, y: 70, note: 'Spiritual sessions' },
];

export const demoStore: StoreItem[] = [
  { id: 's-1', name: 'Rendezvous Tee', cost: 80, emoji: '👕', tag: 'Popular' },
  { id: 's-2', name: 'Glocal Cap', cost: 60, emoji: '🧢' },
  { id: 's-3', name: 'Sticker Pack', cost: 25, emoji: '✨' },
  { id: 's-4', name: 'Refreshment', cost: 30, emoji: '🥤' },
];

export const demoNotifications: AppNotification[] = [
  { id: 'n-1', title: 'Expert Talk 02 starts soon', body: 'Main Hall · 10:30 AM. Add it to your program.', time: '5 min ago', read: false },
  { id: 'n-2', title: '+20 GP credited', body: 'You earned points for Koomu Talks.', time: '2 hr ago', read: false },
  { id: 'n-3', title: 'Your QR is ready', body: 'Redeem your Glocal Points at the store.', time: 'Yesterday', read: true },
];

export const demoActivities: PointActivity[] = [
  {
    id: 'welcome-reward',
    title: 'Welcome Reward',
    reward: 10,
    when: '19 Nov, 2:00 pm',
    description: 'Welcome to Rendezvous! Claim your welcome Glocal Points and start exploring!',
    claimed: false,
  },
  {
    id: 'expert-convos',
    title: 'Expert Convos',
    reward: 30,
    when: '19 Nov, 5:00 pm',
    description: 'Attend the expert conversation and scan the booth QR to claim your coins.',
    claimed: false,
    requiresRegistration: true,
    registrationEventId: 'e-2',
  },
  {
    id: 'prochat',
    title: 'ProChat',
    reward: 20,
    when: '19 Nov, 9:00 pm',
    description: 'Join ProChat, scan your participant card at the venue and collect your reward.',
    claimed: false,
  },
  {
    id: 'buy-a-book',
    title: 'Buy a Book',
    reward: 15,
    when: 'Anytime',
    description: 'Pick up a book from the fest stall and scan the counter QR to earn coins.',
    claimed: false,
  },
  {
    id: 'visit-expo',
    title: 'Visit Expo',
    reward: 50,
    when: 'Anytime',
    description: 'Walk through the expo stalls and scan at the exit desk.',
    claimed: false,
  },
];

export const demoEvents: FestivalEvent[] = [
  {
    id: 'e-1',
    title: 'Inauguration & Recitation',
    description:
      'Open the festival with recitation, introductions and a welcome from the organising committee.',
    category: 'Other',
    date: 'Thu, 19 Nov',
    startTime: '09:00 AM',
    endTime: '10:00 AM',
    venue: 'Main Ground',
    organizer: 'Rendezvous Team',
    image: '/images/1.jpg.jpeg',
    tag: 'Opening',
  },
  {
    id: 'e-2',
    title: 'Expert Talk 01',
    description:
      'An expert conversation on faith, learning and building a purposeful student community.',
    category: 'Expert Conversations',
    date: 'Thu, 19 Nov',
    startTime: '10:30 AM',
    endTime: '11:30 AM',
    venue: 'Main Hall',
    organizer: 'Academic Forum',
    image: '/images/3.jpg.jpeg',
    tag: 'Popular',
  },
  {
    id: 'e-3',
    title: 'Quran Competition',
    description: 'A recitation competition open to participants across the campus.',
    category: 'Competition',
    date: 'Thu, 19 Nov',
    startTime: '02:00 PM',
    endTime: '04:00 PM',
    venue: 'Seminar Hall',
    organizer: 'Quran Circle',
    image: '/images/2.jpg.jpeg',
  },
  {
    id: 'e-4',
    title: 'Glocal VR Experience',
    description: 'Step into an immersive demo of the Glocal Points world.',
    category: 'Experience',
    date: 'Fri, 20 Nov',
    startTime: '11:30 AM',
    endTime: '01:00 PM',
    venue: 'Expo Block',
    organizer: 'Glocal Team',
    image: '/images/1.jpg.jpeg',
    tag: 'New',
  },
  {
    id: 'e-5',
    title: 'Naat Competition',
    description: 'A devotional evening of voice, rhythm and celebrated performers.',
    category: 'Entertainment',
    date: 'Sat, 21 Nov',
    startTime: '07:30 PM',
    endTime: '09:30 PM',
    venue: 'Main Ground',
    organizer: 'Cultural Cell',
    image: '/images/3.jpg.jpeg',
  },
  {
    id: 'e-6',
    title: 'Festival Workshop',
    description: 'A hands-on session on design, teamwork and storytelling for campus events.',
    category: 'Workshop',
    date: 'Sun, 22 Nov',
    startTime: '10:00 AM',
    endTime: '12:00 PM',
    venue: 'Seminar Hall',
    organizer: 'Rendezvous Team',
    image: '/images/2.jpg.jpeg',
  },
];

export const demoCampusPoints = [
  { id: 'c-1', name: 'Manzil House', shortName: 'MZ', points: 480 },
  { id: 'c-2', name: 'Noor House', shortName: 'NR', points: 425 },
  { id: 'c-3', name: 'Hikma House', shortName: 'HK', points: 390 },
  { id: 'c-4', name: 'Sunnah House', shortName: 'SN', points: 310 },
  { id: 'c-5', name: 'Rihla House', shortName: 'RH', points: 275 },
];

export const demoProgramResults = [
  {
    id: 'r-1',
    name: 'Expert Talk 01',
    category: 'Expert Conversations',
    winners: [
      { rank: 1, name: 'Ahammed Rifas', score: 96 },
      { rank: 2, name: 'Fathima Noora', score: 92 },
      { rank: 3, name: 'Anas Kabeer', score: 88 },
    ],
  },
  {
    id: 'r-2',
    name: 'Quran Competition',
    category: 'Competition',
    winners: [
      { rank: 1, name: 'Yusuf Ameen', score: 98 },
      { rank: 2, name: 'Amina Shahida', score: 94 },
      { rank: 3, name: 'Midlaj Thonikkadavan', score: 91 },
    ],
  },
  {
    id: 'r-3',
    name: 'Naat Competition',
    category: 'Entertainment',
    winners: [
      { rank: 1, name: 'Fathima Noora', score: 95 },
      { rank: 2, name: 'Ahammed Rifas', score: 90 },
    ],
  },
  {
    id: 'r-4',
    name: 'Glocal Quiz',
    category: 'Competition',
    winners: [
      { rank: 1, name: 'Anas Kabeer', score: 89 },
      { rank: 2, name: 'Yusuf Ameen', score: 85 },
    ],
  },
  {
    id: 'r-5',
    name: 'Festival Workshop',
    category: 'Workshop',
    winners: [
      { rank: 1, name: 'Amina Shahida', score: 93 },
      { rank: 2, name: 'Midlaj Thonikkadavan', score: 87 },
    ],
  },
  {
    id: 'r-6',
    name: 'Cultural Night',
    category: 'Entertainment',
    winners: [
      { rank: 1, name: 'Noor House', score: 97 },
      { rank: 2, name: 'Manzil House', score: 94 },
    ],
  },
  {
    id: 'r-7',
    name: 'Inauguration & Recitation',
    category: 'Other',
    winners: [
      { rank: 1, name: 'Hikma House', score: 90 },
      { rank: 2, name: 'Rihla House', score: 86 },
    ],
  },
];
