// Public project copy supplied by the owner, 30 November 2026.
export const helpCorner = {
  summary: 'A Flutter and Spring Boot platform where donors pledge resources, distributors coordinate handoffs, and recipients receive community support.',
  description: 'Explore how Muni Prasad K built HelpCorner with Flutter, Java, Spring Boot, and MongoDB to coordinate donation pledges, distribution, and status updates.',
  image: '/demo/helpcorner/helpcorner-overview.png',
  imageAlt: 'HelpCorner overview showing donor, distributor, and recipient roles, mobile pledge and tracking screens, and the services behind donation updates.',
  participants: [
    ['Donor', 'Register, pledge resources, receive updates, and review donation history.'],
    ['Distributor', 'Review pending pledges, accept or decline them, coordinate the transfer, and track distributions.'],
    ['Recipient', 'Register a need and coordinate receipt with the distributor.'],
  ],
  components: [
    ['Flutter and Dart', 'Mobile screens for registration, pledging, acceptance, and tracking'],
    ['Firebase Authentication and Cloud Firestore', 'Mobile sign-in, profile data, and real-time updates'],
    ['Spring Boot and MongoDB', 'Donation workflow APIs and persistent backend records'],
    ['Amazon SQS', 'Queue work for asynchronous processing'],
    ['Firebase Admin SDK and Firebase Cloud Messaging', 'Deliver push updates to the mobile app'],
    ['Twilio', 'Send donation updates by SMS'],
    ['Amazon S3', 'Configured storage for donation-related files and images'],
  ],
}
