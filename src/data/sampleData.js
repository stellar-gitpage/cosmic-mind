/**
 * SAMPLE DATA FOR DAILY WINS APP
 * 
 * This file contains all sample data that can be loaded into the app.
 * Fixed dates used for Oct/Nov/Dec 2025 as requested.
 */

export const SAMPLE_CARDS = [
  // === NOVEMBER 2025 DATA ===
  {
    id: 'sample_nov25_1',
    date: '2025-11-09T12:00:00.000Z',
    intention: 'Design planet system for cosmic mind app',
    wins: [
      {
        text: 'Designed planet orbit mechanics for goal tracking',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: {
          text: 'Need to figure out how to connect multiple planets with same goal',
          status: 'complete',
          createdDate: '2025-11-09T12:00:00.000Z',
          addressedDate: '2025-11-11T12:00:00.000Z'
        },
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      },
      {
        text: 'Morning run - 3 miles',
        category: 'Fitness',
        color: '#34d399',
        icon: 'Dumbbell',
        reflection: null
      }
    ],
    tags: ['code', 'design', 'run']
  },
  {
    id: 'sample_nov25_2',
    date: '2025-11-11T12:00:00.000Z',
    intention: 'Implement elliptical orbit system',
    wins: [
      {
        text: 'Implemented elliptical orbits around goal stars',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: {
          text: 'Orbits working! Now need curved pathways between same-goal planets',
          status: 'complete',
          createdDate: '2025-11-11T12:00:00.000Z',
          addressedDate: '2025-11-15T12:00:00.000Z'
        },
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      },
      {
        text: 'Studied SVG path animations',
        category: 'Knowledge',
        color: '#a78bfa',
        icon: 'Book',
        reflection: null
      },
      {
        text: 'Called old friend from college',
        category: 'Social',
        color: '#f472b6',
        icon: 'Heart',
        reflection: null
      }
    ],
    tags: ['code', 'learn', 'social']
  },
  {
    id: 'sample_nov25_3',
    date: '2025-11-15T12:00:00.000Z',
    intention: 'Big day for Cosmic Mind MVP features',
    wins: [
      {
        text: 'Refactored state management for planet logic',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: null,
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      },
      {
        text: 'Implemented midpoint orbit algorithm',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: null,
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      }
    ],
    tags: ['code', 'orbit', 'goal']
  },
  {
    id: 'sample_nov25_4',
    date: '2025-11-30T12:00:00.000Z',
    intention: 'Wrap up November goals',
    wins: [
      {
        text: 'Completed full system test of orbit visualization',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: {
          text: 'Ready to move to December phase: Performance tuning',
          status: 'open',
          createdDate: '2025-11-30T12:00:00.000Z',
          addressedDate: null
        }
      }
    ],
    tags: ['test', 'code']
  },

  // === OCTOBER 2025 DATA (Previous Context) ===
  {
    id: 'sample_oct25_1',
    date: '2025-10-15T12:00:00.000Z',
    intention: 'Start Quantum Mechanics Basics',
    wins: [
      {
        text: 'Studied Chapter 1: Wave Functions',
        category: 'Knowledge',
        color: '#a78bfa',
        icon: 'Book',
        reflection: {
          text: 'Wave-particle duality is confusing but fascinating',
          status: 'complete',
          createdDate: '2025-10-15T12:00:00.000Z',
          addressedDate: '2025-10-16T12:00:00.000Z'
        }
      },
      {
        text: 'Set up new dev environment for personal site',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: null
      }
    ],
    tags: ['study', 'setup']
  },
  {
    id: 'sample_oct25_2',
    date: '2025-10-28T12:00:00.000Z',
    intention: 'Deep dive into Linear Algebra',
    wins: [
      {
        text: 'Mastered Eigenvalues and Eigenvectors',
        category: 'Knowledge',
        color: '#a78bfa',
        icon: 'Book',
        reflection: {
          text: 'Crucial for quantum mechanics later',
          status: 'open',
          createdDate: '2025-10-28T12:00:00.000Z',
          addressedDate: null
        }
      },
      {
        text: 'Ran 5K in 28 mins',
        category: 'Fitness',
        color: '#34d399',
        icon: 'Dumbbell',
        reflection: null
      }
    ],
    tags: ['math', 'run']
  },

  // === DECEMBER 2025 DATA (Future Goals) ===
  {
    id: 'sample_dec25_1',
    date: '2025-12-05T12:00:00.000Z',
    intention: 'Performance Optimization Phase',
    wins: [
      {
        text: 'Profiled render performance of constellation',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: {
          text: 'Need to use memoization for star positions',
          status: 'in_progress',
          createdDate: '2025-12-05T12:00:00.000Z',
          addressedDate: null
        },
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      }
    ],
    tags: ['perf', 'code']
  },
  {
    id: 'sample_dec25_2',
    date: '2025-12-19T12:00:00.000Z',
    intention: 'Launch Day!',
    wins: [
      {
        text: 'Deployed Cosmic Mind MVP to Production',
        category: 'Tech',
        color: '#60a5fa',
        icon: 'Code',
        reflection: {
          text: 'It is live! 100 users in first hour.',
          status: 'complete',
          createdDate: '2025-12-19T12:00:00.000Z',
          addressedDate: '2025-12-19T12:00:00.000Z'
        },
        goal: {
          text: 'Launch cosmic mind app MVP in 30 days',
          deadline: '2025-12-19',
          createdDate: '2025-11-09T12:00:00.000Z'
        }
      },
      {
        text: 'Celebratory dinner with team',
        category: 'Social',
        color: '#f472b6',
        icon: 'Heart',
        reflection: null
      }
    ],
    tags: ['launch', 'party']
  }
];

/**
 * Populates sample data into storage
 * Saves sample cards to localStorage
 * @returns {Promise<void>}
 */
export const populateSampleData = async () => {
  // Check if Cursor storage is available
  try {
    for (const card of SAMPLE_CARDS) {
      localStorage.setItem(`win:${card.id}`, JSON.stringify(card));
    }
    console.log(`Successfully loaded ${SAMPLE_CARDS.length} sample cards`);
  } catch (error) {
    console.error('Error populating sample data:', error);
    throw error;
  }
};
