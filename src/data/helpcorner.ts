// Owner-supplied project copy and clarified non-IoT flows, 2 December 2026.
export const helpCorner = {
  summary: 'A Flutter and Spring Boot platform where donors pledge resources, distributors coordinate handoffs, and recipients receive community support.',
  description: 'Explore how Muni Prasad K built HelpCorner with Flutter, Java, Spring Boot, and MongoDB to coordinate donation pledges, distribution, and status updates.',
  image: '/demo/helpcorner/helpcorner-overview.png',
  imageAlt: 'HelpCorner overview showing donor, distributor, and recipient roles, mobile pledge and tracking screens, and the services behind donation updates.',
  participants: [
    ['Donor', 'Register through Firebase Authentication, create a Firestore profile, pledge resources, receive SMS and push status updates, and track donation history.'],
    ['Distributor', 'Register as a distributor, view pending donations, generate distribution quotes, accept or reject donations, coordinate the transfer, and track the distribution summary.'],
    ['Recipient', 'Register a need, match it with appropriate donors, coordinate receipt through the distributor, and receive real-time push updates.'],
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
  journeys: [
    { role: 'Donor', title: 'Make the offer visible', steps: ['Register through Firebase Authentication.', 'Create the participant profile in Firestore.', 'Pledge resources for donation.', 'Receive SMS and push updates when donation status changes.', 'Return to donation history to follow the offer.'] },
    { role: 'Distributor', title: 'Take responsibility for the next handoff', steps: ['Register as a distributor.', 'Review pending donations.', 'Generate quotes for distribution.', 'Accept or reject a donation.', 'Coordinate accepted work and track the distribution summary.'] },
    { role: 'Recipient', title: 'Connect a need with available support', steps: ['Register a need in the system.', 'Match the need with appropriate donors.', 'Let the distributor coordinate the transfer.', 'Receive real-time progress updates through push notifications.'] },
  ],
  protections: [
    ['Firebase Authentication', 'User sign-in and session identity.'],
    ['MongoDB Atlas', 'Authenticated database connections over TLS and protection of connection credentials.'],
    ['AWS IAM', 'Access permissions for the AWS services used by the application.'],
    ['Twilio verification', 'Phone-number verification supporting SMS communication.'],
    ['Spring CORS configuration', 'Controls permitted cross-origin browser requests; it does not replace API authorization.'],
  ],
}
