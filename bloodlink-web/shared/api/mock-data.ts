import type {
  BloodRequest,
  Donor,
  Hospital,
  Review,
  User,
} from "@/shared/api/types";

/**
 * Seed data for mock mode. All of it is fictional and exists so the UI is
 * usable before the Node backend is connected — never ship it as real data.
 */

/** Approximate real coordinates, so distances are genuinely computed. */
export const mockHospitals: Hospital[] = [
  { id: "h1", name: "Bir Hospital", address: "Kanti Path, Kathmandu", isActive: true, latitude: 27.7045, longitude: 85.3145 },
  { id: "h2", name: "Patan Hospital", address: "Lagankhel, Lalitpur", isActive: true, latitude: 27.6682, longitude: 85.3206 },
  { id: "h3", name: "Teaching Hospital", address: "Maharajgunj, Kathmandu", isActive: true, latitude: 27.7355, longitude: 85.3300 },
  { id: "h4", name: "Bharatpur Hospital", address: "Bharatpur, Chitwan", isActive: true, latitude: 27.6766, longitude: 84.4330 },
  { id: "h5", name: "Koshi Hospital", address: "Biratnagar, Morang", isActive: true, latitude: 26.4633, longitude: 87.2718 },
];

export const mockConditions = [
  "Surgery",
  "Accident / trauma",
  "Childbirth",
  "Cancer treatment",
  "Anaemia",
  "Dialysis",
  "Other",
];

export const mockCurrentUser: User = {
  id: "u1",
  fullName: "Demo User",
  email: "demo@example.com",
  phone: "+977 9800000001",
  bloodGroup: "O+",
  gender: "female",
  dateOfBirth: "2001-04-18",
  healthCondition: "",
  averageRating: 4.8,
  ratingCount: 12,
  isVerified: true,
  isAvailable: true,
  // Donated recently, so the eligibility countdown is visible in the demo.
  lastDonationDate: new Date(Date.now() - 30 * 86_400_000).toISOString(),
  // Admin in the demo so the management screens are reachable.
  isAdmin: true,
};

export const mockDonors: Donor[] = [
  { id: "d1", fullName: "Aarav Shrestha", bloodGroup: "O+", averageRating: 4.9, ratingCount: 24, isAvailable: true },
  { id: "d2", fullName: "Sita Tamang", bloodGroup: "O+", averageRating: 4.8, ratingCount: 19, isAvailable: true },
  { id: "d3", fullName: "Bikash Rai", bloodGroup: "O+", averageRating: 4.6, ratingCount: 15, isAvailable: true },
  { id: "d4", fullName: "Nisha Maharjan", bloodGroup: "O+", averageRating: 4.5, ratingCount: 11, isAvailable: true },
  { id: "d5", fullName: "Rohan Thapa", bloodGroup: "O+", averageRating: 4.3, ratingCount: 8, isAvailable: false },
  { id: "d6", fullName: "Anjali Karki", bloodGroup: "O+", averageRating: 4.2, ratingCount: 6, isAvailable: true },
];

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

export const mockRequests: BloodRequest[] = [
  {
    id: "r1",
    bloodGroup: "O+",
    urgency: "critical",
    forSelf: false,
    condition: "Accident / trauma",
    hospital: mockHospitals[0],
    status: "pending",
    createdAt: hoursAgo(2),
    requesterId: "u9",
    requesterName: "Manish Adhikari",
    patientName: "Ramesh Adhikari",
    patientPhone: "+977 9800000011",
    patientRelationship: "Father",
    distanceKm: 2.4,
  },
  {
    id: "r2",
    bloodGroup: "O+",
    urgency: "urgent",
    forSelf: true,
    condition: "Surgery",
    hospital: mockHospitals[1],
    status: "pending",
    createdAt: hoursAgo(5),
    requesterId: "u10",
    requesterName: "Sunita Lama",
    distanceKm: 5.1,
  },
  {
    id: "r3",
    bloodGroup: "A+",
    urgency: "critical",
    forSelf: false,
    condition: "Childbirth",
    hospital: mockHospitals[2],
    status: "pending",
    createdAt: hoursAgo(8),
    requesterId: "u11",
    requesterName: "Deepak Basnet",
    patientName: "Mina Basnet",
    patientPhone: "+977 9800000012",
    patientRelationship: "Wife",
    distanceKm: 7.8,
  },
  {
    id: "r4",
    bloodGroup: "O+",
    urgency: "routine",
    forSelf: true,
    condition: "Dialysis",
    hospital: mockHospitals[3],
    status: "pending",
    createdAt: hoursAgo(11),
    requesterId: "u12",
    requesterName: "Kabita Poudel",
    distanceKm: 14.2,
  },
  {
    id: "r5",
    bloodGroup: "B+",
    urgency: "routine",
    forSelf: true,
    condition: "Cancer treatment",
    hospital: mockHospitals[4],
    status: "pending",
    createdAt: hoursAgo(20),
    requesterId: "u13",
    requesterName: "Prakash Yadav",
    distanceKm: 31.6,
  },
  /* Older than the expiry window, so the stale-request handling is visible. */
  {
    id: "r8",
    bloodGroup: "O+",
    urgency: "routine",
    forSelf: true,
    condition: "Surgery",
    hospital: mockHospitals[2],
    status: "pending",
    createdAt: hoursAgo(24 * 20),
    requesterId: "u15",
    requesterName: "Bimala Thapa",
  },
  /* Owned by the signed-in user, so History → Received has content. */
  {
    id: "r6",
    bloodGroup: "O+",
    urgency: "urgent",
    forSelf: true,
    condition: "Anaemia",
    hospital: mockHospitals[0],
    status: "completed",
    createdAt: hoursAgo(72),
    requesterId: mockCurrentUser.id,
    requesterName: mockCurrentUser.fullName,
    acceptedByDonorId: "d2",
    acceptedByDonorName: "Sita Tamang",
  },
  /* Donated by the signed-in user, so History → Donated has content. */
  {
    id: "r7",
    bloodGroup: "O+",
    urgency: "urgent",
    forSelf: false,
    condition: "Surgery",
    hospital: mockHospitals[1],
    status: "completed",
    createdAt: hoursAgo(120),
    requesterId: "u14",
    requesterName: "Gita Sharma",
    patientName: "Hari Sharma",
    patientRelationship: "Husband",
    acceptedByDonorId: mockCurrentUser.id,
    acceptedByDonorName: mockCurrentUser.fullName,
  },
];

const daysAgo = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

/** Fictional reviews so the profile pages have something to show. */
export const mockReviews: Review[] = [
  {
    id: "rev1",
    requestId: "r90",
    subjectId: "d1",
    reviewerName: "Sunita Lama",
    stars: 5,
    comment:
      "Came to Bir Hospital within the hour and stayed until the transfusion was done. I cannot thank him enough.",
    createdAt: daysAgo(4),
  },
  {
    id: "rev2",
    requestId: "r91",
    subjectId: "d1",
    reviewerName: "Deepak Basnet",
    stars: 5,
    comment: "Very calm and reassuring with my wife. Turned up exactly when he said he would.",
    createdAt: daysAgo(12),
  },
  {
    id: "rev3",
    requestId: "r92",
    subjectId: "d1",
    reviewerName: "Kabita Poudel",
    stars: 4,
    comment: "Arrived a little late because of traffic, but kept me updated the whole way.",
    createdAt: daysAgo(28),
  },
  {
    id: "rev4",
    requestId: "r93",
    subjectId: "d1",
    reviewerName: "Prakash Yadav",
    stars: 5,
    createdAt: daysAgo(45),
  },
  {
    id: "rev5",
    requestId: "r94",
    subjectId: "d2",
    reviewerName: "Gita Sharma",
    stars: 5,
    comment: "Donated twice for our family now. Genuinely kind person.",
    createdAt: daysAgo(8),
  },
  {
    id: "rev6",
    requestId: "r95",
    subjectId: "d2",
    reviewerName: "Manish Adhikari",
    stars: 4,
    comment: "Helpful and easy to reach.",
    createdAt: daysAgo(20),
  },
  {
    id: "rev7",
    requestId: "r96",
    subjectId: "d3",
    reviewerName: "Sita Tamang",
    stars: 5,
    comment: "Responded at 2am when nobody else did.",
    createdAt: daysAgo(6),
  },
];
