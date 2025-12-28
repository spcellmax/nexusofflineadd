import { Team, ImpactType, Iteration, Member, BusinessComponent, JiraBug, ImpactSeverity, ApprovalStatus, Document, DocCategory, Release, Epic, Sprint, Ticket, SubTask, WorkStatus, WorkPriority, BusinessCall, EpicPlatform, AppContext, EpicCategory } from './types';

export const ALL_TEAMS = Object.values(Team);

export const QA_TEAMS = [Team.QA_BACKEND, Team.QA_ANDROID, Team.QA_IOS, Team.QA_WEB];
export const DEV_TEAMS = [Team.BACKEND, Team.FE_ANDROID, Team.FE_IOS, Team.FE_WEB];

export const EPIC_PLATFORMS = Object.values(EpicPlatform);
export const APP_CONTEXTS = Object.values(AppContext);
export const EPIC_CATEGORIES = Object.values(EpicCategory);

export const getRequiredApprovers = (type: ImpactType, description: string): Team[] => {
  if (type === ImpactType.BACKEND) {
    return [Team.QA_BACKEND, Team.BACKEND, Team.PRODUCT]; 
  }
  return [Team.QA_WEB, Team.PRODUCT, Team.UI_UX];
};

export const INITIAL_MEMBERS: Member[] = [
  { id: 'm1', name: 'Alice Admin', email: 'alice@company.com', team: Team.ADMIN, role: 'LEAD', joinedAt: 1702512000000 },
  { id: 'm2', name: 'Bob Backend', email: 'bob@company.com', team: Team.BACKEND, role: 'LEAD', joinedAt: 1702512000000 },
  { id: 'm3', name: 'Carol Product', email: 'carol@company.com', team: Team.PRODUCT, role: 'LEAD', joinedAt: 1702512000000 },
  { id: 'm4', name: 'Dave QA', email: 'dave@company.com', team: Team.QA_WEB, role: 'MEMBER', joinedAt: 1702598400000 },
  { id: 'm5', name: 'Eve Design', email: 'eve@company.com', team: Team.UI_UX, role: 'MEMBER', joinedAt: 1702598400000 },
];

export const INITIAL_COMPONENTS: BusinessComponent[] = [
  { 
    id: 'c1', 
    name: 'User Management System', 
    description: 'Handles all user lifecycle events including registration, login, and profile updates.', 
    owner: Team.BACKEND, 
    techStack: 'NodeJS, PostgreSQL, Redis',
    dependencies: ['Identity Provider', 'Email Service'],
    docUrl: 'https://wiki.company.com/user-mgmt'
  },
  { 
    id: 'c2', 
    name: 'Authentication Service', 
    description: 'OAuth2 provider and JWT token generation.', 
    owner: Team.BACKEND, 
    parentId: 'c1',
    techStack: 'GoLang',
    docUrl: 'https://wiki.company.com/auth'
  },
  { 
    id: 'c3', 
    name: 'Checkout Flow', 
    description: 'The primary user journey for purchasing items.', 
    owner: Team.PRODUCT, 
    techStack: 'React, Redux',
    dependencies: ['Payment Gateway', 'Inventory System']
  },
  { 
    id: 'c4', 
    name: 'Payment Gateway Integration', 
    description: 'Wrapper service for Stripe and PayPal.', 
    owner: Team.BACKEND, 
    parentId: 'c3',
    techStack: 'NodeJS SDKs'
  },
];

export const INITIAL_BUSINESS_CALLS: BusinessCall[] = [
  {
    id: 'bc1',
    title: 'PCI Compliance for New Gateway',
    description: 'Agreement to support PCI-DSS Level 1 standards for the new Stripe integration. Requires legal sign-off on data handling.',
    componentIds: ['c4', 'c3'],
    createdAt: Date.now() - 10000000,
    status: 'IN_REVIEW',
    approvals: {
      BUSINESS: ApprovalStatus.APPROVED,
      TECH: ApprovalStatus.APPROVED,
      ACCOUNTS: ApprovalStatus.PENDING,
      FINANCE: ApprovalStatus.APPROVED,
      LEGAL: ApprovalStatus.PENDING,
      COMPLIANCE: ApprovalStatus.PENDING
    }
  },
  {
    id: 'bc2',
    title: 'User Data Retention Policy',
    description: 'Defining the 5-year retention rule for inactive user accounts to comply with GDPR.',
    componentIds: ['c1'],
    createdAt: Date.now() - 5000000,
    status: 'APPROVED',
    approvals: {
      BUSINESS: ApprovalStatus.APPROVED,
      TECH: ApprovalStatus.APPROVED,
      ACCOUNTS: ApprovalStatus.APPROVED,
      FINANCE: ApprovalStatus.APPROVED,
      LEGAL: ApprovalStatus.APPROVED,
      COMPLIANCE: ApprovalStatus.APPROVED
    }
  }
];

export const INITIAL_BUGS: JiraBug[] = [
  {
    id: 'b1',
    jiraKey: 'PROJ-101',
    title: 'Auth token expires too early during checkout',
    url: 'https://jira.company.com/browse/PROJ-101',
    status: 'OPEN',
    priority: 'HIGH',
    affectedComponentId: 'c2'
  },
  {
    id: 'b2',
    jiraKey: 'PROJ-102',
    title: 'Cart crashes when removing last item via swipe',
    url: 'https://jira.company.com/browse/PROJ-102',
    status: 'RESOLVED',
    priority: 'MEDIUM',
    affectedComponentId: 'c3'
  }
];

export const MOCK_ITERATION: Iteration = {
  id: 'iter-001',
  title: 'Checkout Flow Revamp v2.0',
  description: 'Implementing a new one-click checkout process to increase conversion rates by 15%.',
  status: 'PLANNING',
  createdAt: Date.now(),
  impacts: [
    {
      id: 'imp-1',
      title: 'Update Order Schema',
      description: 'API Schema change for /order/create to accept loyalty_points_id. Requires DB migration.',
      type: ImpactType.BACKEND,
      severity: ImpactSeverity.HIGH,
      raisedBy: Team.BACKEND,
      status: ApprovalStatus.PENDING,
      approvals: [Team.BACKEND],
      requiredApprovals: [Team.QA_BACKEND, Team.BACKEND, Team.PRODUCT],
      affectedComponentIds: ['c4'],
      createdAt: Date.now() - 100000,
    },
  ],
  proposals: [
    {
        id: 'prop-1',
        title: 'Integrate Loyalty Points Payment',
        description: 'Allow users to pay up to 50% of the cart value using loyalty points.',
        prdLink: 'https://docs.google.com/doc/loyalty-prd',
        createdBy: Team.PRODUCT,
        createdAt: Date.now() - 200000,
        impacts: [
            {
                componentId: 'c3', // Checkout
                description: 'UI needs a slider to select points. Validation logic to cap at 50%.',
                devApproach: 'Use the new Slider component from Design System. Call /calculate-total on change.',
                emApproved: true,
                qaApproved: true
            },
            {
                componentId: 'c4', // Payment Gateway
                description: 'Needs to support split payments (Card + Points).',
                devApproach: '', // Pending
                emApproved: false,
                qaApproved: false
            }
        ]
    }
  ]
};

export const INITIAL_DOCS: Document[] = [
  {
    id: 'd1',
    title: 'Frontend Component Standards',
    category: DocCategory.OTHER,
    content: 'All React components must use the "lucide-react" library for icons. Styles should be implemented using Tailwind CSS utility classes. Avoid using inline styles.',
    lastUpdated: 1703442000000,
    authorTeam: Team.FE_WEB,
    tags: ['react', 'standards', 'css'],
    linkedComponentId: 'c3'
  },
  {
    id: 'd2',
    title: 'API Versioning Policy',
    category: DocCategory.API_DOC,
    content: 'We use Semantic Versioning (SemVer) for all internal APIs. Breaking changes must be released under a new major version path (e.g., /v2/users).',
    lastUpdated: 1703355600000,
    authorTeam: Team.BACKEND,
    tags: ['api', 'policy'],
    linkedComponentId: 'c2'
  },
  {
    id: 'd3',
    title: 'How to Reset User 2FA',
    category: DocCategory.OTHER,
    content: '1. Go to User Management. \n2. Search for the user email. \n3. Click "Reset MFA" in the actions menu. \n4. The user will receive an email to re-configure their authenticator.',
    lastUpdated: 1703600000000,
    authorTeam: Team.ADMIN,
    tags: ['support', '2fa'],
    linkedComponentId: 'c1'
  }
];

export const INITIAL_RELEASES: Release[] = [
  {
    id: 'r1',
    version: 'v2.1.0',
    title: 'Biometric Auth Rollout',
    description: 'Enabling FaceID and Fingerprint login for mobile apps. Requires deep linking updates.',
    componentId: 'c2',
    linkedDocIds: ['d2'],
    status: 'PRODUCTION',
    releaseDate: 1709251200000,
    qaChecklist: {
        regression: true,
        progression: true,
        staging: true,
        preProd: true,
        production: true,
        postRelease: true
    }
  },
  {
    id: 'r2',
    version: 'v2.2.0-beta',
    title: 'One-Click Checkout',
    description: 'Streamlined checkout process reducing steps from 5 to 1. Currently in A/B testing.',
    componentId: 'c3',
    linkedDocIds: ['d1'],
    status: 'STAGING',
    releaseDate: 1710460800000,
    qaChecklist: {
        regression: true,
        progression: true,
        staging: true,
        preProd: false,
        production: false,
        postRelease: false
    }
  }
];

// --- Work Management Mock Data ---

export const INITIAL_EPICS: Epic[] = [
  {
    id: 'EPIC-1',
    title: 'Fuel Order Experience Revamp',
    description: 'Modernizing the fuel ordering flow to support one-click reordering and loyalty integration.',
    status: 'IN_PROGRESS',
    startDate: 1709251200000,
    endDate: 1711843200000,
    owner: Team.FE_WEB,
    category: EpicCategory.FEATURE,
    platform: EpicPlatform.WEB,
    appContext: AppContext.CUSTOMER
  },
  {
    id: 'EPIC-2',
    title: 'Technical Debt Paydown Q2',
    description: 'Refactoring legacy authentication services and updating dependencies.',
    status: 'PLANNED',
    startDate: 1711929600000,
    endDate: 1714521600000,
    owner: Team.BACKEND,
    category: EpicCategory.TECH_DEBT,
    platform: EpicPlatform.WEB,
    appContext: AppContext.PARTNER
  }
];

export const INITIAL_SPRINTS: Sprint[] = [
  {
    id: 'sprint-24-web',
    name: 'Sprint 24',
    team: Team.FE_WEB,
    goal: 'Complete biometric auth and finalize checkout UI',
    startDate: 1709510400000,
    endDate: 1710720000000,
    status: 'ACTIVE'
  },
  {
    id: 'sprint-25-web',
    name: 'Sprint 25',
    team: Team.FE_WEB,
    goal: 'Backend migrations for loyalty points',
    startDate: 1710720000000,
    endDate: 1711929600000,
    status: 'PLANNED'
  },
  {
    id: 'sprint-10-be',
    name: 'Sprint 10 (Backend)',
    team: Team.BACKEND,
    goal: 'API Stability',
    startDate: 1710720000000,
    endDate: 1711929600000,
    status: 'ACTIVE'
  }
];

export const INITIAL_TICKETS: Ticket[] = [
  {
    id: 'WEB-101',
    type: 'STORY',
    team: Team.FE_WEB,
    epicId: 'EPIC-1',
    sprintId: 'sprint-24-web',
    title: 'As a user, I want to login with FaceID',
    description: 'Implement biometric prompt on login screen for iOS and Android.',
    priority: WorkPriority.HIGH,
    status: WorkStatus.IN_DEVELOPMENT,
    points: 5,
    assignee: 'm5',
    reporter: 'm3',
    componentId: 'c2',
    createdAt: Date.now() - 5000000,
    dueDate: Date.now() + 864000000,
    comments: [
      { id: 'c1', authorId: 'm3', text: 'Confirmed this requirement with security team.', createdAt: Date.now() - 4000000 }
    ],
    linkedProposalId: 'prop-1'
  },
  {
    id: 'WEB-102',
    type: 'STORY',
    team: Team.FE_WEB,
    epicId: 'EPIC-1',
    sprintId: 'sprint-24-web',
    title: 'As a user, I want to see my last order',
    description: 'Display last order details on dashboard for quick reorder.',
    priority: WorkPriority.MEDIUM,
    status: WorkStatus.TODO,
    points: 3,
    assignee: 'm4',
    reporter: 'm3',
    componentId: 'c1',
    createdAt: Date.now() - 4000000,
    dueDate: Date.now() + 432000000,
    comments: [],
    linkedProposalId: 'prop-1'
  },
  {
    id: 'WEB-103',
    type: 'BUG',
    team: Team.FE_WEB,
    epicId: 'EPIC-1',
    sprintId: undefined, // Backlog
    title: 'Loyalty slider crashes on iOS Safari',
    description: 'When dragging the slider, the app freezes.',
    priority: WorkPriority.CRITICAL,
    status: WorkStatus.BACKLOG,
    points: 2,
    reporter: 'm4',
    componentId: 'c3',
    createdAt: Date.now(),
    comments: []
  },
  {
    id: 'BE-201',
    type: 'TASK',
    team: Team.BACKEND,
    epicId: 'EPIC-2',
    sprintId: 'sprint-10-be',
    title: 'Upgrade Node.js to v20',
    description: 'Security patches requirement.',
    priority: WorkPriority.HIGH,
    status: WorkStatus.TODO,
    points: 8,
    reporter: 'm2',
    componentId: 'c2',
    createdAt: Date.now(),
    comments: []
  }
];

export const INITIAL_SUBTASKS: SubTask[] = [
  {
    id: 'st-1',
    ticketId: 'WEB-101',
    title: 'Integrate native biometric SDK',
    description: 'Use the new React Native Biometric package.',
    status: 'DONE',
    assignee: 'm5',
    priority: WorkPriority.HIGH,
    createdAt: Date.now() - 4500000,
    comments: []
  },
  {
    id: 'st-2',
    ticketId: 'WEB-101',
    title: 'Design fallback PIN screen',
    description: 'Figma link attached in main ticket.',
    status: 'IN PROGRESS',
    assignee: 'm5',
    priority: WorkPriority.MEDIUM,
    createdAt: Date.now() - 4200000,
    comments: []
  }
];
