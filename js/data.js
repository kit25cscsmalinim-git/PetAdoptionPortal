/* ============================================================
   PawBridge — Seed Data & Sample Studio Portraits
   All images are local assets so the app works 100% offline.
   ============================================================ */
(function (global) {
  'use strict';

  const SAMPLE_IMAGES = [
    { label: 'Beagle Puppy', src: 'assets/images/pet-daisy.jpg' },
    { label: 'Ginger Tabby', src: 'assets/images/pet-milo.jpg' },
    { label: 'Welsh Corgi', src: 'assets/images/pet-simba.jpg' },
    { label: 'Chocolate Lab', src: 'assets/images/pet-coco.jpg' },
    { label: 'Tuxedo Kitten', src: 'assets/images/pet-oreo.jpg' },
    { label: 'Bonded Pair', src: 'assets/images/hero-pets.jpg' }
  ];

  const WORKFLOW_STAGES = [
    'Submitted',
    'Under Review',
    'Meet & Greet',
    'Approved',
    'Adopted'
  ];

  const ALL_REQUEST_STATUSES = [
    ...WORKFLOW_STAGES,
    'Rejected',
    'Withdrawn'
  ];

  const SEED_PETS = [
    {
      id: 'pet-daisy',
      name: 'Daisy',
      species: 'Dog',
      breed: 'Tricolor Beagle',
      ageValue: 8,
      ageUnit: 'months',
      gender: 'Female',
      size: 'Medium',
      color: 'Tricolor (Tan, Black & White)',
      energy: 'High',
      location: 'Bengaluru, KA',
      fee: 2500,
      status: 'Available',
      photo: 'assets/images/pet-daisy.jpg',
      vaccinated: true,
      neutered: true,
      microchipped: true,
      goodWithKids: true,
      goodWithPets: true,
      houseTrained: true,
      urgent: false,
      isPair: false,
      traits: ['Playful', 'Curious', 'Food-motivated', 'Social'],
      shelterName: 'Indiranagar Foster Collective',
      shelterEmail: 'fosters@indiranagar-paws.org',
      shelterPhone: '+91 98450 22190',
      description:
        'Daisy was rescued with her litter from a construction site and blossomed into the happiest little explorer. She knows sit, stay, and walks nicely on a harness. Ideal for an active family or anyone who enjoys morning park walks and evening cuddles.',
      createdAt: '2026-12-20T10:30:00Z'
    },
    {
      id: 'pet-milo',
      name: 'Milo',
      species: 'Cat',
      breed: 'Ginger Tabby',
      ageValue: 1,
      ageUnit: 'years',
      gender: 'Male',
      size: 'Small',
      color: 'Orange & Cream',
      energy: 'Calm',
      location: 'Mumbai, MH',
      fee: 1000,
      status: 'Pending',
      photo: 'assets/images/pet-milo.jpg',
      vaccinated: true,
      neutered: true,
      microchipped: false,
      goodWithKids: true,
      goodWithPets: true,
      houseTrained: true,
      urgent: false,
      isPair: false,
      traits: ['Gentle', 'Window-watcher', 'Litter trained', 'Affectionate'],
      shelterName: 'Bandra Whiskers Rescue',
      shelterEmail: 'care@bandrawhiskers.org',
      shelterPhone: '+91 98201 44512',
      description:
        'Milo is a serene sunlit-nap enthusiast who greets visitors with soft chirps. He came to us after his elderly owner relocated and adjusts smoothly to calm apartments. He loves chin scratches, wand toys, and quiet evenings near a sunny balcony.',
      createdAt: '2026-12-18T14:15:00Z'
    },
    {
      id: 'pet-simba',
      name: 'Simba',
      species: 'Dog',
      breed: 'Pembroke Welsh Corgi',
      ageValue: 3,
      ageUnit: 'years',
      gender: 'Male',
      size: 'Medium',
      color: 'Red & White',
      energy: 'Moderate',
      location: 'Pune, MH',
      fee: 3500,
      status: 'Available',
      photo: 'assets/images/pet-simba.jpg',
      vaccinated: true,
      neutered: true,
      microchipped: true,
      goodWithKids: true,
      goodWithPets: false,
      houseTrained: true,
      urgent: true,
      isPair: false,
      traits: ['Smart', 'Loyal', 'Comedy gold', 'Alert'],
      shelterName: 'Koregaon Pet Haven',
      shelterEmail: 'hello@koregaonhaven.org',
      shelterPhone: '+91 97654 88103',
      description:
        'Simba is a bright, people-obsessed Corgi looking for a foster-to-adopt home soon as his current foster is travelling next month. He already knows basic agility tricks, loves puzzle feeders, and thrives as the solo spoiled star of the house.',
      createdAt: '2026-12-23T09:00:00Z'
    },
    {
      id: 'pet-coco',
      name: 'Coco',
      species: 'Dog',
      breed: 'Chocolate Labrador',
      ageValue: 4,
      ageUnit: 'years',
      gender: 'Female',
      size: 'Large',
      color: 'Rich Chocolate',
      energy: 'Moderate',
      location: 'Chennai, TN',
      fee: 2000,
      status: 'Available',
      photo: 'assets/images/pet-coco.jpg',
      vaccinated: true,
      neutered: true,
      microchipped: true,
      goodWithKids: true,
      goodWithPets: true,
      houseTrained: true,
      urgent: false,
      isPair: false,
      traits: ['Gentle giant', 'Calm leash', 'Fetch lover', 'Patient'],
      shelterName: 'Adyar Happy Tails',
      shelterEmail: 'adopt@adyarhappytails.org',
      shelterPhone: '+91 98409 31078',
      description:
        'Coco is the definition of an old soul in a glossy chocolate coat. She calmly lies beside your desk during work hours and perks right up for an evening beach stroll or tennis ball toss. Wonderful for first-time dog parents and kids alike.',
      createdAt: '2026-12-16T11:45:00Z'
    },
    {
      id: 'pet-oreo',
      name: 'Oreo',
      species: 'Cat',
      breed: 'Tuxedo Shorthair',
      ageValue: 6,
      ageUnit: 'months',
      gender: 'Male',
      size: 'Small',
      color: 'Black & White',
      energy: 'High',
      location: 'Hyderabad, TS',
      fee: 0,
      status: 'Available',
      photo: 'assets/images/pet-oreo.jpg',
      vaccinated: true,
      neutered: false,
      microchipped: false,
      goodWithKids: true,
      goodWithPets: true,
      houseTrained: true,
      urgent: false,
      isPair: false,
      traits: ['Playful', 'Litter trained', 'Curious', 'Purr engine'],
      shelterName: 'Jubilee Paws Foundation',
      shelterEmail: 'team@jubileepaws.org',
      shelterPhone: '+91 90001 77420',
      description:
        'Always dressed in his sharpest tuxedo, Oreo is a lively kitten full of zoomies and affection. Free adoption to a loving indoor home that commits to his upcoming neutering booster (partially sponsored by our clinic partner).',
      createdAt: '2026-12-24T16:20:00Z'
    },
    {
      id: 'pet-bruno-pepper',
      name: 'Bruno & Pepper',
      species: 'Dog',
      breed: 'Golden Retriever & Tabby Pair',
      ageValue: 2,
      ageUnit: 'years',
      gender: 'Pair',
      size: 'Large',
      color: 'Golden & Classic Tabby',
      energy: 'Moderate',
      location: 'Bengaluru, KA',
      fee: 4000,
      status: 'Adopted',
      photo: 'assets/images/hero-pets.jpg',
      vaccinated: true,
      neutered: true,
      microchipped: true,
      goodWithKids: true,
      goodWithPets: true,
      houseTrained: true,
      urgent: false,
      isPair: true,
      traits: ['Bonded duo', 'Sofa buddies', 'House trained', 'Calm'],
      shelterName: 'Whitefield Second Chances',
      shelterEmail: 'pair@secondchances.org',
      shelterPhone: '+91 99002 55318',
      description:
        'Best friends since rescue day, Bruno and Pepper curl up on the exact same sofa every morning. Adopted together as a bonded duo to a wonderful home in Koramangala with a sunlit terrace garden!',
      createdAt: '2026-12-10T08:30:00Z'
    }
  ];

  const SEED_REQUESTS = [
    {
      id: 'PAW-2026-1042',
      petId: 'pet-milo',
      applicantName: 'Ananya Sharma',
      email: 'ananya.sharma@example.com',
      phone: '+91 98204 51092',
      city: 'Mumbai, MH',
      housingType: 'Apartment (Own)',
      hasYard: false,
      householdSize: '2 adults',
      otherPets: 'None',
      experience: 'Raised two rescued indoor cats during college.',
      schedule: 'Work from home 4 days/week',
      reason:
        'Our calm sunlit flat in Powai is fully netted and ready for an affectionate companion. Milo sounds like the exact gentle soul we have been hoping to welcome.',
      status: 'Meet & Greet',
      meetGreetDate: '2026-12-29T11:30',
      submittedAt: '2026-12-21T10:12:00Z',
      updatedAt: '2026-12-26T15:40:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-12-21T10:12:00Z',
          actor: 'Applicant',
          note: 'Application submitted online with balcony-netting confirmation.'
        },
        {
          status: 'Under Review',
          timestamp: '2026-12-23T09:30:00Z',
          actor: 'Shelter Coordinator',
          note: 'Reviewed housing details and veterinary reference. Looks like a great match for Milo!'
        },
        {
          status: 'Meet & Greet',
          timestamp: '2026-12-26T15:40:00Z',
          actor: 'Shelter Coordinator',
          note: 'In-person Meet & Greet scheduled at Bandra Whiskers foster lounge on 29 Dec at 11:30 AM.'
        }
      ]
    },
    {
      id: 'PAW-2026-1041',
      petId: 'pet-daisy',
      applicantName: 'Rohan Kulkarni',
      email: 'rohan.k@example.com',
      phone: '+91 98451 66781',
      city: 'Bengaluru, KA',
      housingType: 'Independent House',
      hasYard: true,
      householdSize: '2 adults, 1 child (9 yrs)',
      otherPets: '1 friendly 5-yr-old Indie dog',
      experience: 'Current dog parent for 5 years.',
      schedule: 'Hybrid schedule; someone is always home mornings & evenings',
      reason:
        'Our Indie dog loves younger playmates and we have a securely fenced backyard plus daily walks at Cubbon Park every weekend.',
      status: 'Under Review',
      meetGreetDate: '',
      submittedAt: '2026-12-24T13:05:00Z',
      updatedAt: '2026-12-25T11:20:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-12-24T13:05:00Z',
          actor: 'Applicant',
          note: 'Submitted adoption request for Daisy.'
        },
        {
          status: 'Under Review',
          timestamp: '2026-12-25T11:20:00Z',
          actor: 'Shelter Coordinator',
          note: 'Checking fence height and planning a dog-to-dog introduction checklist.'
        }
      ]
    },
    {
      id: 'PAW-2026-1039',
      petId: 'pet-coco',
      applicantName: 'Meera Nair',
      email: 'meera.nair@example.com',
      phone: '+91 98402 19834',
      city: 'Chennai, TN',
      housingType: 'Independent House',
      hasYard: true,
      householdSize: '3 adults',
      otherPets: 'None',
      experience: 'Previously fostered a senior Golden Retriever for 6 months.',
      schedule: 'Flexible remote software engineer',
      reason:
        'Looking for a gentle adult Labrador who loves slow beach walks and quiet mornings. Our family is completely on board.',
      status: 'Approved',
      meetGreetDate: '2026-12-22T17:00',
      submittedAt: '2026-12-19T08:45:00Z',
      updatedAt: '2026-12-26T18:10:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-12-19T08:45:00Z',
          actor: 'Applicant',
          note: 'Application submitted with foster coordinator reference.'
        },
        {
          status: 'Under Review',
          timestamp: '2026-12-20T12:10:00Z',
          actor: 'Shelter Coordinator',
          note: 'Reference verified enthusiastically; home video tour approved.'
        },
        {
          status: 'Meet & Greet',
          timestamp: '2026-12-22T17:00:00Z',
          actor: 'Shelter Coordinator',
          note: 'Coco warmed up instantly during the evening walk at Elliot’s Beach.'
        },
        {
          status: 'Approved',
          timestamp: '2026-12-26T18:10:00Z',
          actor: 'Shelter Coordinator',
          note: 'Adoption approved! Awaiting final pickup paperwork and vaccination booklet handoff.'
        }
      ]
    },
    {
      id: 'PAW-2026-1035',
      petId: 'pet-bruno-pepper',
      applicantName: 'Karthik & Priya Menon',
      email: 'karthik.menon@example.com',
      phone: '+91 99008 44112',
      city: 'Bengaluru, KA',
      housingType: 'Duplex Villa',
      hasYard: true,
      householdSize: '2 adults',
      otherPets: 'None',
      experience: 'Lifelong dog and cat caregivers.',
      schedule: 'Alternating WFH schedule',
      reason:
        'We dreamed of adopting a bonded dog-and-cat pair together. Our terrace garden and indoor setup are tailored for both Bruno and Pepper.',
      status: 'Adopted',
      meetGreetDate: '2026-12-14T10:30',
      submittedAt: '2026-12-11T09:15:00Z',
      updatedAt: '2026-12-18T16:00:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-12-11T09:15:00Z',
          actor: 'Applicant',
          note: 'Applied for bonded pair Bruno & Pepper.'
        },
        {
          status: 'Under Review',
          timestamp: '2026-12-12T10:00:00Z',
          actor: 'Shelter Coordinator',
          note: 'Verified enclosed terrace and prior pet experience.'
        },
        {
          status: 'Meet & Greet',
          timestamp: '2026-12-14T10:30:00Z',
          actor: 'Shelter Coordinator',
          note: 'Both pets curled up beside Karthik & Priya within 20 minutes!'
        },
        {
          status: 'Approved',
          timestamp: '2026-12-16T14:20:00Z',
          actor: 'Shelter Coordinator',
          note: 'Final approval granted and adoption agreement signed.'
        },
        {
          status: 'Adopted',
          timestamp: '2026-12-18T16:00:00Z',
          actor: 'Shelter Coordinator',
          note: 'Bruno & Pepper went home! Follow-up wellness check scheduled in 30 days.'
        }
      ]
    },
    {
      id: 'PAW-2026-1043',
      petId: 'pet-simba',
      applicantName: 'Vikram Deshmukh',
      email: 'vikram.d@example.com',
      phone: '+91 97650 90821',
      city: 'Pune, MH',
      housingType: 'Apartment (Rent, Pet-Friendly)',
      hasYard: false,
      householdSize: '1 adult',
      otherPets: 'None',
      experience: 'First-time adopter; completed puppy readiness workshop.',
      schedule: 'Work from home 5 days/week',
      reason:
        'I live near Koregaon Park trails and work from home full-time. Ready to give Simba tons of mental stimulation and affection as my only pet.',
      status: 'Submitted',
      meetGreetDate: '',
      submittedAt: '2026-12-27T07:50:00Z',
      updatedAt: '2026-12-27T07:50:00Z',
      history: [
        {
          status: 'Submitted',
          timestamp: '2026-12-27T07:50:00Z',
          actor: 'Applicant',
          note: 'Application received. Waiting for coordinator review.'
        }
      ]
    }
  ];

  global.PawData = {
    SAMPLE_IMAGES,
    WORKFLOW_STAGES,
    ALL_REQUEST_STATUSES,
    SEED_PETS,
    SEED_REQUESTS
  };
})(window);
