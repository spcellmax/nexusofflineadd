export enum Team {
  ADMIN = 'Admin / PM',
  PRODUCT = 'Product',
  UI_UX = 'UI/UX',
  BACKEND = 'Backend',
  FE_ANDROID = 'Android FE',
  FE_IOS = 'iOS FE',
  FE_WEB = 'Web App',
  QA_BACKEND = 'QA Backend',
  QA_ANDROID = 'QA Android',
  QA_IOS = 'QA iOS',
  QA_WEB = 'QA Web',
}

export enum ImpactType {
  FRONTEND = 'FRONTEND',
  BACKEND = 'BACKEND',
}

export enum ImpactSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  BLOCKER = 'BLOCKER',
}

export enum ApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export interface Member {
  id: string;
  name: string;
  email: string;
  team: Team;
  role: 'LEAD' | 'MEMBER';
  joinedAt: number;
}

export interface BusinessComponent {
  id: string;
  name: string;
  description: string;
  owner?: Team; // Made Optional
  parentId?: string;
  techStack?: string;
  dependencies?: string[];
  docUrl?: string;
}

export interface JiraBug {
  id: string;
  jiraKey: string;
  title: string;
  url: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  affectedComponentId: string;
}

export interface ImpactItem {
  id: string;
  title: string;
  description: string;
  type: ImpactType;
  severity: ImpactSeverity;
  raisedBy: Team;
  status: ApprovalStatus;
  approvals: Team[];
  requiredApprovals: Team[];
  affectedComponentIds: string[];
  createdAt: number;
}

export interface ComponentImpact {
  componentId: string;
  description: string;
  devApproach: string;
  emApproved: boolean;
  qaApproved: boolean;
}

export interface ProductProposal {
  id: string;
  title: string;
  description: string;
  prdLink: string;
  impacts: ComponentImpact[];
  createdBy: Team;
  createdAt: number;
}

export interface Iteration {
  id: string;
  title: string;
  description: string;
  status: 'PLANNING' | 'IN_PROGRESS' | 'COMPLETED';
  impacts: ImpactItem[];
  proposals: ProductProposal[];
  createdAt: number;
}

export interface Notification {
  id: string;
  message: string;
  type: 'INFO' | 'ACTION' | 'SUCCESS' | 'ALERT';
  targetTeam?: Team;
  read: boolean;
  createdAt: number;
}

export enum DocCategory {
  API_DOC = 'API Documentation',
  PRD = 'PRD',
  FIGMA = 'Figma Design',
  QA_TEST = 'QA Test Cases',
  OTHER = 'Others'
}

export interface Document {
  id: string;
  title: string;
  category: DocCategory;
  content: string;
  lastUpdated: number;
  authorTeam: Team;
  tags: string[];
  linkedComponentId?: string;
  figmaUrl?: string;
  impactReportId?: string; // KB Mapping
}

export interface QAChecklist {
  regression: boolean;
  progression: boolean;
  staging: boolean;
  preProd: boolean;
  production: boolean;
  postRelease: boolean;
}

export interface Release {
  id: string;
  version: string;
  title: string;
  description: string;
  componentId: string;
  linkedDocIds: string[];
  status: 'PLANNED' | 'STAGING' | 'PRODUCTION';
  releaseDate: number;
  qaChecklist?: QAChecklist; // Accountability
}

export type Stakeholder = 'BUSINESS' | 'TECH' | 'ACCOUNTS' | 'FINANCE' | 'LEGAL' | 'COMPLIANCE';

export interface BusinessCall {
  id: string;
  title: string;
  description: string;
  componentIds: string[];
  approvals: Record<Stakeholder, ApprovalStatus>;
  createdAt: number;
  status: 'DRAFT' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED';
}

export enum WorkStatus {
  BACKLOG = 'BACKLOG',
  BLOCKED = 'BLOCKED',
  TODO = 'TO DO',
  IN_DEVELOPMENT = 'IN DEVELOPMENT',
  CODE_REVIEW = 'CODE REVIEW',
  QA_READY = 'QA READY',
  QA_TESTING = 'QA TESTING',
  STAG_QA_DONE = 'STAG QA DONE',
  PROD_RELEASED = 'PROD RELEASED',
  PROD_QA_DONE = 'PROD QA DONE',
}

export enum WorkPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export type TicketType = 'STORY' | 'BUG' | 'TASK' | 'SUBTASK'; // Added Subtask explicitly

export interface Sprint {
  id: string;
  team: Team;
  name: string;
  goal: string;
  startDate: number;
  endDate: number;
  status: 'ACTIVE' | 'PLANNED' | 'COMPLETED';
}

// Epic Definitions
export enum EpicPlatform {
  ANDROID = 'Android',
  IOS = 'iOS',
  WEB = 'Web'
}

export enum AppContext {
  CUSTOMER = 'Customer App',
  PARTNER = 'Partner App',
  OPERATOR = 'Operator App'
}

export enum EpicCategory {
  FEATURE = 'New Feature',
  ENHANCEMENT = 'Enhancement',
  TECH_DEBT = 'Tech Debt',
  COMPLIANCE = 'Compliance',
  INFRASTRUCTURE = 'Infrastructure'
}

export interface Epic {
  id: string;
  title: string;
  description: string;
  status: 'IN_PROGRESS' | 'PLANNED' | 'DONE';
  startDate: number;
  endDate: number;
  owner: Team;
  // Strict Validation Fields
  category: EpicCategory;
  platform: EpicPlatform;
  appContext: AppContext;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: number;
}

export interface Ticket {
  id: string;
  type: TicketType;
  epicId?: string; // Story belongs to Epic
  parentStoryId?: string; // Subtask belongs to Story
  sprintId?: string;
  team: Team;
  title: string;
  description: string;
  priority: WorkPriority;
  status: WorkStatus;
  points?: number;
  assignee?: string;
  reporter?: string;
  componentId: string; // Mandatory mapping
  subComponentId?: string; // Optional sub-mapping
  createdAt: number;
  dueDate?: number;
  comments?: Comment[];
  // Story Validation
  linkedProposalId?: string;
  linkedImpactReportId?: string;
}

export interface SubTask {
  id: string;
  ticketId: string; // Parent Ticket
  title: string;
  description?: string;
  status: 'TO DO' | 'IN PROGRESS' | 'DONE';
  assignee?: string;
  priority?: WorkPriority;
  createdAt: number;
  dueDate?: number;
  comments?: Comment[];
}