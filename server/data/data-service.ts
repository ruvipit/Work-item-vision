import { JiraData, Space, WorkItem, Person, Sprint, Version, View, FilterConfig, Team, Board } from '../../shared/types';
import * as fs from 'fs';
import * as path from 'path';

// Helper functions for generating realistic dates relative to today
function getRelativeDate(daysOffset: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date;
}

function formatDateString(date: Date): string {
  return date.toISOString().split('T')[0];
}

function formatDateTimeString(date: Date): string {
  return date.toISOString();
}

// Generate a random date between two dates
function randomDateBetween(startDaysAgo: number, endDaysAgo: number): Date {
  const start = getRelativeDate(-startDaysAgo);
  const end = getRelativeDate(-endDaysAgo);
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// Sample data generator for now - will be replaced with XML parsing
function generateSampleData(): JiraData {
  // Teams directory - can exist across multiple spaces
  const teams: Team[] = [
    {
      id: "team-ios",
      name: "iOS",
      description: "iOS mobile application development team",
      leadId: "p1",
      memberIds: ["p1", "p2", "p4", "p7"],
      spaceIds: ["online-ordering"]
    },
    {
      id: "team-android",
      name: "Android",
      description: "Android mobile application development team",
      leadId: "p3",
      memberIds: ["p3", "p5", "p8", "p10"],
      spaceIds: ["online-ordering"]
    },
    {
      id: "team-web",
      name: "Web",
      description: "Web platform development team",
      leadId: "p6",
      memberIds: ["p6", "p9", "p11", "p12"],
      spaceIds: ["online-ordering"]
    }
  ];

  // People with photographic avatars from randomuser.me
  const people: Person[] = [
    { id: "p1", email: "sarah.chen@company.com", name: "Sarah Chen", avatar: "https://randomuser.me/api/portraits/women/32.jpg" },
    { id: "p2", email: "mike.johnson@company.com", name: "Mike Johnson", avatar: "https://randomuser.me/api/portraits/men/45.jpg" },
    { id: "p3", email: "emily.davis@company.com", name: "Emily Davis", avatar: "https://randomuser.me/api/portraits/women/68.jpg" },
    { id: "p4", email: "alex.kumar@company.com", name: "Alex Kumar", avatar: "https://randomuser.me/api/portraits/men/22.jpg" },
    { id: "p5", email: "lisa.martinez@company.com", name: "Lisa Martinez", avatar: "https://randomuser.me/api/portraits/women/89.jpg" },
    { id: "p6", email: "john.smith@company.com", name: "John Smith", avatar: "https://randomuser.me/api/portraits/men/67.jpg" },
    { id: "p7", email: "amy.wang@company.com", name: "Amy Wang", avatar: "https://randomuser.me/api/portraits/women/44.jpg" },
    { id: "p8", email: "david.brown@company.com", name: "David Brown", avatar: "https://randomuser.me/api/portraits/men/83.jpg" },
    { id: "p9", email: "rachel.green@company.com", name: "Rachel Green", avatar: "https://randomuser.me/api/portraits/women/26.jpg" },
    { id: "p10", email: "tom.anderson@company.com", name: "Tom Anderson", avatar: "https://randomuser.me/api/portraits/men/12.jpg" },
    { id: "p11", email: "julia.wilson@company.com", name: "Julia Wilson", avatar: "https://randomuser.me/api/portraits/women/50.jpg" },
    { id: "p12", email: "carlos.rodriguez@company.com", name: "Carlos Rodriguez", avatar: "https://randomuser.me/api/portraits/men/35.jpg" },
  ];

  // Create sprints with dates relative to today
  const bgSprints: Sprint[] = [
    {
      id: "bg-sprint-1",
      name: "BG Sprint 23",
      state: "closed",
      startDate: formatDateString(getRelativeDate(-120)), // 4 months ago
      endDate: formatDateString(getRelativeDate(-106)),   // ~3.5 months ago
      goal: "Complete propulsion module integration testing"
    },
    {
      id: "bg-sprint-2",
      name: "BG Sprint 24",
      state: "active",
      startDate: formatDateString(getRelativeDate(-14)), // 2 weeks ago
      endDate: formatDateString(getRelativeDate(0)),     // today
      goal: "Implement telemetry dashboard and monitoring"
    },
    {
      id: "bg-sprint-3",
      name: "BG Sprint 25",
      state: "future",
      startDate: formatDateString(getRelativeDate(0)),   // today
      endDate: formatDateString(getRelativeDate(14)),    // 2 weeks from now
      goal: "Performance optimization and stress testing"
    }
  ];

  const neoSprints: Sprint[] = [
    {
      id: "neo-sprint-1",
      name: "NEO Sprint 10",
      state: "closed",
      startDate: formatDateString(getRelativeDate(-28)), // 4 weeks ago
      endDate: formatDateString(getRelativeDate(-14)),   // 2 weeks ago
      goal: "Launch beta version of customer portal"
    },
    {
      id: "neo-sprint-2",
      name: "NEO Sprint 11",
      state: "active",
      startDate: formatDateString(getRelativeDate(-14)), // 2 weeks ago
      endDate: formatDateString(getRelativeDate(0)),     // today
      goal: "Implement advanced analytics and reporting"
    },
    {
      id: "neo-sprint-3",
      name: "NEO Sprint 12",
      state: "future",
      startDate: formatDateString(getRelativeDate(0)),   // today
      endDate: formatDateString(getRelativeDate(14)),    // 2 weeks from now
      goal: "Mobile app development phase 1"
    }
  ];

  const cpSprints: Sprint[] = [
    {
      id: "cp-sprint-1",
      name: "CP Sprint 5",
      state: "active",
      startDate: formatDateString(getRelativeDate(-14)), // 2 weeks ago
      endDate: formatDateString(getRelativeDate(0)),     // today
      goal: "Improve customer ticket resolution time"
    },
    {
      id: "cp-sprint-2",
      name: "CP Sprint 6",
      state: "future",
      startDate: formatDateString(getRelativeDate(0)),   // today
      endDate: formatDateString(getRelativeDate(14)),    // 2 weeks from now
      goal: "Launch knowledge base and self-help resources"
    }
  ];

  // Create versions with realistic dates
  const bgVersions: Version[] = [
    { id: "bg-v1", name: "1.0.0", released: true, releaseDate: formatDateString(getRelativeDate(-180)), archived: false }, // 6 months ago
    { id: "bg-v2", name: "1.1.0", released: true, releaseDate: formatDateString(getRelativeDate(-90)), archived: false },  // 3 months ago
    { id: "bg-v3", name: "2.0.0", released: false, releaseDate: formatDateString(getRelativeDate(90)), archived: false }   // 3 months from now
  ];

  const neoVersions: Version[] = [
    { id: "neo-v1", name: "0.9.0-beta", released: true, releaseDate: formatDateString(getRelativeDate(-120)), archived: false },  // 4 months ago
    { id: "neo-v2", name: "1.0.0", released: false, releaseDate: formatDateString(getRelativeDate(45)), archived: false },        // 1.5 months from now
    { id: "neo-v3", name: "1.1.0", released: false, releaseDate: formatDateString(getRelativeDate(150)), archived: false }        // 5 months from now
  ];

  const cpVersions: Version[] = [
    { id: "cp-v1", name: "2.0.0", released: true, releaseDate: formatDateString(getRelativeDate(-150)), archived: false },  // 5 months ago
    { id: "cp-v2", name: "2.1.0", released: false, releaseDate: formatDateString(getRelativeDate(30)), archived: false },    // 1 month from now
    { id: "cp-v3", name: "2.2.0", released: false, releaseDate: formatDateString(getRelativeDate(100)), archived: false }    // ~3 months from now
  ];

  // Create sample work items for Beyond Gravity with realistic dates
  const bgWorkItems: WorkItem[] = [
    {
      id: "bg1",
      key: "BG-1",
      type: "epic",
      title: "Propulsion System Overhaul",
      description: "Complete redesign of the satellite propulsion system for improved efficiency and reliability",
      status: "in-progress",
      priority: "highest",
      reporter: people[0],
      assignee: people[1],
      labels: ["propulsion", "critical-path", "q4-objective"],
      createdAt: formatDateTimeString(randomDateBetween(180, 150)),  // Created ~5-6 months ago
      updatedAt: formatDateTimeString(randomDateBetween(3, 0)),      // Updated recently
      dueDate: formatDateString(getRelativeDate(90)),                // Due in 3 months
      components: ["Propulsion Module"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "bg2",
      key: "BG-2",
      type: "story",
      title: "Design new ion thruster configuration",
      description: "Create detailed designs for the new ion thruster system with improved specific impulse",
      status: "done",
      priority: "high",
      reporter: people[1],
      assignee: people[2],
      epicKey: "BG-1",
      sprint: "bg-sprint-1",
      storyPoints: 8,
      labels: ["design", "propulsion"],
      createdAt: formatDateTimeString(randomDateBetween(150, 120)),  // Created ~4-5 months ago
      updatedAt: formatDateTimeString(randomDateBetween(45, 30)),    // Completed ~1-1.5 months ago
      components: ["Propulsion Module"],
      fixVersions: ["2.0.0"],
      affectsVersions: []
    },
    {
      id: "bg3",
      key: "BG-3",
      type: "task",
      title: "Implement thruster control algorithms",
      description: "Develop control algorithms for precise thrust vectoring and impulse management",
      status: "in-progress",
      priority: "high",
      reporter: people[2],
      assignee: people[3],
      parentKey: "BG-2",
      sprint: "bg-sprint-2",
      labels: ["backend", "algorithms"],
      createdAt: formatDateTimeString(randomDateBetween(90, 75)),   // Created ~2.5-3 months ago
      updatedAt: formatDateTimeString(randomDateBetween(2, 0)),     // Updated very recently
      dueDate: formatDateString(getRelativeDate(14)),              // Due in 2 weeks
      components: ["Propulsion Module", "Navigation Control"],
      fixVersions: [],
      affectsVersions: [],
      timeTracking: {
        originalEstimate: "3d",
        remainingEstimate: "1d",
        timeSpent: "2d"
      }
    },
    {
      id: "bg4",
      key: "BG-4",
      type: "bug",
      title: "Telemetry data inconsistency during high-thrust maneuvers",
      description: "Telemetry readings show inconsistent values when thrust exceeds 80% capacity",
      status: "review",
      priority: "highest",
      reporter: people[4],
      assignee: people[5],
      sprint: "bg-sprint-2",
      labels: ["bug", "telemetry", "production-issue"],
      createdAt: formatDateTimeString(randomDateBetween(10, 7)),    // Found ~1 week ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // Updated recently
      components: ["Telemetry System"],
      affectsVersions: ["1.1.0"],
      fixVersions: ["1.1.1"]
    },
    {
      id: "bg5",
      key: "BG-5",
      type: "story",
      title: "Real-time telemetry dashboard",
      description: "Build a real-time dashboard for monitoring satellite telemetry data",
      status: "in-progress",
      priority: "medium",
      reporter: people[0],
      assignee: people[6],
      sprint: "bg-sprint-2",
      storyPoints: 13,
      labels: ["frontend", "dashboard", "monitoring"],
      createdAt: formatDateTimeString(randomDateBetween(60, 45)),   // Created ~1.5-2 months ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),     // Active work
      dueDate: formatDateString(getRelativeDate(7)),               // Due in 1 week
      components: ["Telemetry System"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "bg6",
      key: "BG-6",
      type: "task",
      title: "Add WebSocket support for live data streaming",
      description: "Implement WebSocket connections for real-time telemetry updates",
      status: "todo",
      priority: "medium",
      reporter: people[6],
      assignee: people[7],
      parentKey: "BG-5",
      sprint: "bg-sprint-2",
      labels: ["backend", "websocket"],
      createdAt: formatDateTimeString(randomDateBetween(20, 15)),  // Created ~2-3 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(20, 15)),  // Not started yet
      components: ["Telemetry System", "Communication Array"],
      fixVersions: [],
      affectsVersions: [],
      timeTracking: {
        originalEstimate: "2d",
        remainingEstimate: "2d"
      }
    }
  ];

  // Create sample work items for Project Neo with realistic dates
  const neoWorkItems: WorkItem[] = [
    {
      id: "neo1",
      key: "NEO-1",
      type: "epic",
      title: "Customer Self-Service Portal",
      description: "Build comprehensive self-service portal for customer account management",
      status: "in-progress",
      priority: "highest",
      reporter: people[4],
      assignee: people[0],
      labels: ["customer-portal", "mvp", "q4-priority"],
      createdAt: formatDateTimeString(randomDateBetween(200, 180)),  // Created ~6-7 months ago
      updatedAt: formatDateTimeString(randomDateBetween(2, 0)),      // Active work
      dueDate: formatDateString(getRelativeDate(60)),                // Due in 2 months
      components: ["Customer Portal"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "neo2",
      key: "NEO-2",
      type: "story",
      title: "User registration and onboarding flow",
      description: "Implement smooth registration process with email verification",
      status: "done",
      priority: "highest",
      reporter: people[0],
      assignee: people[2],
      epicKey: "NEO-1",
      sprint: "neo-sprint-1",
      storyPoints: 13,
      labels: ["authentication", "onboarding"],
      createdAt: formatDateTimeString(randomDateBetween(60, 55)),  // Created 2 months ago
      updatedAt: formatDateTimeString(randomDateBetween(20, 18)),  // Completed ~3 weeks ago
      components: ["Customer Portal", "User Management"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "neo3",
      key: "NEO-3",
      type: "task",
      title: "Design email verification templates",
      description: "Create responsive email templates for verification process",
      status: "done",
      priority: "high",
      reporter: people[2],
      assignee: people[6],
      parentKey: "NEO-2",
      sprint: "neo-sprint-1",
      labels: ["email", "design"],
      createdAt: formatDateTimeString(randomDateBetween(55, 50)),  // Created ~2 months ago
      updatedAt: formatDateTimeString(randomDateBetween(22, 20)),  // Done ~3 weeks ago
      components: ["Notification Service"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "neo4",
      key: "NEO-4",
      type: "story",
      title: "Dashboard with real-time analytics",
      description: "Create interactive dashboard showing account metrics and usage",
      status: "in-progress",
      priority: "high",
      reporter: people[4],
      assignee: people[5],
      epicKey: "NEO-1",
      sprint: "neo-sprint-2",
      storyPoints: 21,
      labels: ["dashboard", "analytics", "real-time"],
      createdAt: formatDateTimeString(randomDateBetween(40, 35)),  // Created ~6 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // Active work
      components: ["Customer Portal", "Analytics Engine"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "neo5",
      key: "NEO-5",
      type: "bug",
      title: "Session timeout not working correctly",
      description: "Users remain logged in after session should have expired",
      status: "review",
      priority: "high",
      reporter: people[7],
      assignee: people[7],
      sprint: "neo-sprint-2",
      labels: ["bug", "security", "session"],
      createdAt: formatDateTimeString(randomDateBetween(6, 5)),    // Found ~1 week ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // In review
      components: ["User Management"],
      affectsVersions: ["0.9.0-beta"],
      fixVersions: []
    }
  ];

  // Create sample work items for Customer Portal with realistic dates
  const cpWorkItems: WorkItem[] = [
    {
      id: "cp1",
      key: "CP-1",
      type: "epic",
      title: "Knowledge Base System",
      description: "Build comprehensive self-service knowledge base",
      status: "in-progress",
      priority: "high",
      reporter: people[8],
      assignee: people[10],
      teamId: "team-web",
      labels: ["knowledge-base", "self-service", "documentation"],
      createdAt: formatDateTimeString(randomDateBetween(50, 45)),  // Created ~7 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // Active work
      dueDate: formatDateString(getRelativeDate(20)),              // Due in ~3 weeks
      components: ["Knowledge Base"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "cp2",
      key: "CP-2",
      type: "story",
      title: "Article management system",
      description: "Create CRUD interface for knowledge base articles",
      status: "done",
      priority: "high",
      reporter: people[10],
      assignee: people[10],
      teamId: "team-web",
      epicKey: "CP-1",
      sprint: "cp-sprint-1",
      storyPoints: 13,
      labels: ["cms", "articles"],
      createdAt: formatDateTimeString(randomDateBetween(40, 35)),  // Created ~6 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(8, 5)),    // Done ~1 week ago
      components: ["Knowledge Base"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "cp3",
      key: "CP-3",
      type: "task",
      title: "Implement iOS push notifications",
      description: "Add push notification support for iOS app",
      status: "in-progress",
      priority: "medium",
      reporter: people[10],
      assignee: people[1],
      teamId: "team-ios",
      parentKey: "CP-2",
      sprint: "cp-sprint-1",
      labels: ["notifications", "ios"],
      createdAt: formatDateTimeString(randomDateBetween(25, 20)),  // Created ~3 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(2, 0)),    // Active work
      components: ["Mobile App"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "cp4",
      key: "CP-4",
      type: "bug",
      title: "Android app crashes on checkout",
      description: "App crashes when processing payment on Android devices",
      status: "blocked",
      priority: "highest",
      reporter: people[9],
      assignee: people[3],
      teamId: "team-android",
      sprint: "cp-sprint-1",
      labels: ["bug", "android", "payment"],
      createdAt: formatDateTimeString(randomDateBetween(3, 2)),    // Found 2-3 days ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // In review
      components: ["Mobile App"],
      fixVersions: [],
      affectsVersions: []
    },
    {
      id: "cp5",
      key: "CP-5",
      type: "story",
      title: "Live chat integration for web",
      description: "Integrate real-time chat support into web portal",
      status: "blocked",
      priority: "high",
      reporter: people[8],
      assignee: people[5],
      teamId: "team-web",
      sprint: "cp-sprint-1",
      storyPoints: 21,
      labels: ["chat", "real-time", "support"],
      createdAt: formatDateTimeString(randomDateBetween(20, 15)),  // Created ~3 weeks ago
      updatedAt: formatDateTimeString(randomDateBetween(1, 0)),    // Active work
      dueDate: formatDateString(getRelativeDate(1)),              // Due tomorrow
      components: ["Chat Support"],
      fixVersions: [],
      affectsVersions: []
    }
  ];

  // Generate additional work items to reach 20-100 per space
  function generateAdditionalWorkItems(prefix: string, startId: number, count: number, spaceComponents: string[], addTeamId: boolean = false): WorkItem[] {
    const items: WorkItem[] = [];
    const types: WorkItem['type'][] = ['story', 'task', 'bug', 'subtask'];
    const statuses: WorkItem['status'][] = ['todo', 'in-progress', 'review', 'done', 'blocked'];
    const priorities: WorkItem['priority'][] = ['highest', 'high', 'medium', 'low', 'lowest'];
    const teamIds = ["team-ios", "team-android", "team-web"];
    
    for (let i = 0; i < count; i++) {
      const id = startId + i;
      const type = types[Math.floor(Math.random() * types.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const assigneeIndex = Math.floor(Math.random() * people.length);
      const reporterIndex = Math.floor(Math.random() * people.length);
      const teamId = addTeamId ? teamIds[Math.floor(Math.random() * teamIds.length)] : undefined;
      
      // Generate realistic dates based on status with expanded ranges
      let createdDaysAgo, updatedDaysAgo, dueDate;
      
      if (status === 'done') {
        // Done items: created 60-365 days ago, completed 1-60 days ago
        createdDaysAgo = Math.floor(Math.random() * 305) + 60;
        updatedDaysAgo = Math.floor(Math.random() * 60) + 1;
      } else if (status === 'in-progress' || status === 'review') {
        // Active items: created 14-180 days ago, updated recently, due soon
        createdDaysAgo = Math.floor(Math.random() * 166) + 14;
        updatedDaysAgo = Math.floor(Math.random() * 5);
        dueDate = formatDateString(getRelativeDate(Math.floor(Math.random() * 30) + 1)); // Due in 1-30 days
      } else if (status === 'todo') {
        // Todo items: created recently to months ago, due in future
        createdDaysAgo = Math.floor(Math.random() * 90) + 1;
        updatedDaysAgo = createdDaysAgo; // Not started yet
        dueDate = formatDateString(getRelativeDate(Math.floor(Math.random() * 120) + 14)); // Due in 2 weeks to 4 months
      } else { // blocked
        // Blocked items: created various times ago, not updated recently
        createdDaysAgo = Math.floor(Math.random() * 120) + 30;
        updatedDaysAgo = Math.floor(Math.random() * 14) + 7;
      }
      
      const workItem: WorkItem = {
        id: `${prefix.toLowerCase()}${id}`,
        key: `${prefix}-${id}`,
        type,
        title: `${type.charAt(0).toUpperCase() + type.slice(1)}: ${prefix} work item ${id}`,
        description: `Description for ${prefix} work item ${id}. This is a ${type} with ${priority} priority.`,
        status,
        priority,
        reporter: people[reporterIndex],
        assignee: Math.random() > 0.3 ? people[assigneeIndex] : undefined,
        labels: [type, priority, status].filter(l => Math.random() > 0.5),
        createdAt: formatDateTimeString(randomDateBetween(createdDaysAgo, createdDaysAgo - 1)),
        updatedAt: formatDateTimeString(randomDateBetween(updatedDaysAgo, Math.max(0, updatedDaysAgo - 1))),
        dueDate: dueDate,
        components: [spaceComponents[Math.floor(Math.random() * spaceComponents.length)]],
        fixVersions: [],
        affectsVersions: [],
        storyPoints: type === 'story' ? Math.floor(Math.random() * 34) + 1 : undefined
      };

      if (teamId) {
        workItem.teamId = teamId;
      }

      items.push(workItem);
    }
    
    return items;
  }

  // Add more items to each space
  bgWorkItems.push(...generateAdditionalWorkItems('BG', 7, 19, ["Propulsion Module", "Telemetry System", "Navigation Control", "Power Management", "Communication Array"], false));
  neoWorkItems.push(...generateAdditionalWorkItems('NEO', 6, 15, ["Customer Portal", "Analytics Engine", "Mobile App", "API Gateway", "User Management", "Notification Service"], false));
  cpWorkItems.push(...generateAdditionalWorkItems('CP', 6, 14, ["Ticketing System", "Knowledge Base", "Chat Support", "Feedback System", "Reports"], true)); // Add team IDs for online ordering items

  // Create spaces
  const spaces: Space[] = [
    {
      id: "marketing",
      key: "MKT",
      name: "Marketing",
      description: "Marketing campaigns, content creation, and brand management",
      leadId: "p3",
      category: "business",
      workItems: bgWorkItems,
      sprints: [],
      components: [],
      versions: [],
      team: people.slice(2, 6)
    },
    {
      id: "facilities",
      key: "FAC",
      name: "Facilities",
      description: "Office maintenance, equipment management, and workspace planning",
      leadId: "p6",
      category: "service",
      workItems: neoWorkItems,
      sprints: [],
      components: [],
      versions: [],
      team: [people[5], people[9]]
    },
    {
      id: "online-ordering",
      key: "ORD",
      name: "Online Ordering",
      description: "E-commerce platform development and maintenance",
      leadId: "p1",
      category: "software",
      workItems: cpWorkItems,
      sprints: cpSprints,
      components: ["Ticketing System", "Knowledge Base", "Chat Support", "Feedback System", "Reports"],
      versions: cpVersions,
      team: people.slice(4, 12)
    }
  ];

  // Function to shuffle an array using Fisher-Yates algorithm
  const shuffleArray = <T>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Define all available view types
  const viewTypes = [
    { type: "list" as const, name: "List" },
    { type: "board" as const, name: "Board" },
    { type: "calendar" as const, name: "Calendar" },
    { type: "timeline" as const, name: "Timeline" },
    { type: "forms" as const, name: "Forms" },
    { type: "backlog" as const, name: "Backlog" }
  ];

  // Create views for each space with randomized order
  let viewIdCounter = 1;
  const views: View[] = [];

  spaces.forEach(space => {
    // For marketing space, ensure list view is first; otherwise randomize
    let orderedViewTypes: typeof viewTypes;
    if (space.id === "marketing") {
      // Put list view first, then the rest
      const listView = viewTypes.find(v => v.type === "list")!;
      const otherViews = viewTypes.filter(v => v.type !== "list");
      orderedViewTypes = [listView, ...shuffleArray(otherViews)];
    } else {
      orderedViewTypes = shuffleArray(viewTypes);
    }
    
    orderedViewTypes.forEach((viewType, index) => {
      const viewId = `view${viewIdCounter++}`;
      const view: View = {
        id: viewId,
        name: viewType.name,
        type: viewType.type,
        spaceId: space.id,
        order: index, // Set order based on position
        columns: viewType.type === "list" ? ["key", "title", "type", "status", "assignee", "priority", "updatedAt"] : undefined,
        groupBy: viewType.type === "board" ? "status" : undefined
      };
      views.push(view);
    });
  });
  
  // Also create some global views if needed
  views.push(
    {
      id: `view${viewIdCounter++}`,
      name: "All Work",
      type: "list",
      spaceId: "all",
      order: 0,
      columns: ["key", "title", "type", "status", "assignee", "priority", "updatedAt"]
    },
    {
      id: `view${viewIdCounter++}`,
      name: "My Work",
      type: "list",
      spaceId: "all",
      order: 1,
      filters: {
        assignee: ["current-user"]
      },
      columns: ["key", "title", "status", "priority", "dueDate"]
    }
  );

  // Create boards for Online Ordering space (Big B boards)
  const boards: Board[] = [
    {
      id: "board-ios",
      spaceId: "online-ordering",
      name: "iOS",
      type: "team",
      filterCriteria: {
        teamId: "team-ios"
      },
      description: "iOS mobile app development work",
      order: 1
    },
    {
      id: "board-android",
      spaceId: "online-ordering",
      name: "Android",
      type: "team",
      filterCriteria: {
        teamId: "team-android"
      },
      description: "Android mobile app development work",
      order: 2
    },
    {
      id: "board-web",
      spaceId: "online-ordering",
      name: "Web",
      type: "team",
      filterCriteria: {
        teamId: "team-web"
      },
      description: "Web platform development work",
      order: 3
    },
    {
      id: "board-blocked",
      spaceId: "online-ordering",
      name: "Blocked",
      type: "status",
      filterCriteria: {
        status: ["blocked"]
      },
      description: "All blocked work items across all teams",
      order: 4
    }
  ];

  // Create views for each board (list, board, timeline)
  const boardViewTypes: Array<{ type: View['type'], name: string }> = [
    { type: "list", name: "List" },
    { type: "board", name: "Board" },
    { type: "timeline", name: "Timeline" }
  ];

  boards.forEach(board => {
    boardViewTypes.forEach((viewType, index) => {
      const viewId = `view${viewIdCounter++}`;
      const view: View = {
        id: viewId,
        name: viewType.name,
        type: viewType.type,
        spaceId: board.spaceId,
        boardId: board.id,
        order: index,
        columns: viewType.type === "list" ? ["key", "title", "type", "status", "assignee", "priority", "updatedAt"] : undefined,
        groupBy: viewType.type === "board" ? "status" : undefined
      };
      views.push(view);
    });
  });

  return {
    spaces,
    people,
    views,
    teams,
    boards
  };
}

// Data service class
class DataService {
  private data: JiraData;

  constructor() {
    this.data = generateSampleData();
  }

  getAllWorkItems(): WorkItem[] {
    return this.data.spaces.flatMap(space => space.workItems);
  }

  getWorkItemsBySpace(spaceId: string): WorkItem[] {
    if (spaceId === 'all') {
      return this.getAllWorkItems();
    }
    const space = this.data.spaces.find(s => s.id === spaceId);
    return space ? space.workItems : [];
  }

  filterWorkItems(workItems: WorkItem[], filters: FilterConfig): WorkItem[] {
    let filtered = [...workItems];

    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter(item => filters.status!.includes(item.status));
    }

    if (filters.type && filters.type.length > 0) {
      filtered = filtered.filter(item => filters.type!.includes(item.type));
    }

    if (filters.assignee && filters.assignee.length > 0) {
      if (filters.assignee.includes('current-user')) {
        // For demo, assume current user is p1
        filtered = filtered.filter(item => item.assignee?.id === 'p1');
      } else {
        filtered = filtered.filter(item => 
          item.assignee && filters.assignee!.includes(item.assignee.id)
        );
      }
    }

    if (filters.priority && filters.priority.length > 0) {
      filtered = filtered.filter(item => filters.priority!.includes(item.priority));
    }

    if (filters.labels && filters.labels.length > 0) {
      filtered = filtered.filter(item => 
        filters.labels!.some(label => item.labels.includes(label))
      );
    }

    if (filters.sprint && filters.sprint.length > 0) {
      if (filters.sprint.includes('active')) {
        // Find active sprints
        const activeSprints = this.data.spaces
          .flatMap(s => s.sprints)
          .filter(sprint => sprint.state === 'active')
          .map(sprint => sprint.id);
        
        filtered = filtered.filter(item => 
          item.sprint && activeSprints.includes(item.sprint)
        );
      } else {
        filtered = filtered.filter(item => 
          item.sprint && filters.sprint!.includes(item.sprint)
        );
      }
    }

    if (filters.searchText) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(item => 
        item.key.toLowerCase().includes(searchLower) ||
        item.title.toLowerCase().includes(searchLower) ||
        (item.description && item.description.toLowerCase().includes(searchLower))
      );
    }

    return filtered;
  }

  searchWorkItems(searchText: string): WorkItem[] {
    const allItems = this.getAllWorkItems();
    return this.filterWorkItems(allItems, { searchText });
  }

  getSpaces(): Space[] {
    return this.data.spaces;
  }

  getPeople(): Person[] {
    return this.data.people;
  }

  getViews(): View[] {
    return this.data.views;
  }

  getView(viewId: string): View | undefined {
    return this.data.views.find(v => v.id === viewId);
  }

  getSpace(spaceId: string): Space | undefined {
    return this.data.spaces.find(s => s.id === spaceId);
  }

  getPerson(personId: string): Person | undefined {
    return this.data.people.find(p => p.id === personId);
  }

  getTeams(): Team[] {
    return this.data.teams;
  }

  getTeam(teamId: string): Team | undefined {
    return this.data.teams.find(t => t.id === teamId);
  }

  getBoards(): Board[] {
    return this.data.boards;
  }

  getBoardsBySpace(spaceId: string): Board[] {
    return this.data.boards.filter(b => b.spaceId === spaceId);
  }

  getBoard(boardId: string): Board | undefined {
    return this.data.boards.find(b => b.id === boardId);
  }

  getWorkItemsForBoard(boardId: string): WorkItem[] {
    const board = this.getBoard(boardId);
    if (!board) return [];
    
    const spaceWorkItems = this.getWorkItemsBySpace(board.spaceId);
    
    // Filter based on board criteria
    let filtered = [...spaceWorkItems];
    
    if (board.filterCriteria.teamId) {
      filtered = filtered.filter(item => item.teamId === board.filterCriteria.teamId);
    }
    
    if (board.filterCriteria.status && board.filterCriteria.status.length > 0) {
      filtered = filtered.filter(item => 
        board.filterCriteria.status!.includes(item.status)
      );
    }
    
    if (board.filterCriteria.labels && board.filterCriteria.labels.length > 0) {
      filtered = filtered.filter(item => 
        item.labels.some(label => board.filterCriteria.labels!.includes(label))
      );
    }
    
    return filtered;
  }

  getWorkItem(workItemId: string): WorkItem | undefined {
    return this.getAllWorkItems().find(item => item.id === workItemId);
  }

  updateWorkItemStatus(workItemId: string, newStatus: WorkItem['status']): WorkItem | undefined {
    // Find the work item across all spaces
    for (const space of this.data.spaces) {
      const workItem = space.workItems.find(item => item.id === workItemId);
      if (workItem) {
        // Update the status
        workItem.status = newStatus;
        workItem.updatedAt = new Date().toISOString();
        return workItem;
      }
    }
    return undefined;
  }

  updateWorkItem(workItemId: string, updates: Partial<WorkItem>): WorkItem | undefined {
    // Find the work item across all spaces
    for (const space of this.data.spaces) {
      const workItem = space.workItems.find(item => item.id === workItemId);
      if (workItem) {
        // Update the work item with provided fields
        Object.assign(workItem, updates);
        workItem.updatedAt = new Date().toISOString();
        return workItem;
      }
    }
    return undefined;
  }

  updateViewOrder(spaceId: string, viewOrders: { id: string; order: number }[]): View[] {
    // Update the order for each view in the space
    viewOrders.forEach(({ id, order }) => {
      const view = this.data.views.find(v => v.id === id && v.spaceId === spaceId);
      if (view) {
        view.order = order;
      }
    });
    
    // Return updated views for this space
    return this.data.views
      .filter(v => v.spaceId === spaceId)
      .sort((a, b) => a.order - b.order);
  }

  createView(viewData: { name: string; type: View['type']; spaceId: string; boardId?: string }): View {
    // Filter views for the same space/board to calculate order
    const relatedViews = this.data.views.filter(v => {
      if (viewData.boardId) {
        return v.boardId === viewData.boardId;
      }
      return v.spaceId === viewData.spaceId && !v.boardId;
    });
    const maxOrder = relatedViews.length > 0 ? Math.max(...relatedViews.map(v => v.order)) : -1;
    
    const newView: View = {
      id: `view${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: viewData.name,
      type: viewData.type,
      spaceId: viewData.spaceId,
      boardId: viewData.boardId,
      order: maxOrder + 1,
      columns: viewData.type === "list" ? ["key", "title", "type", "status", "assignee", "priority", "updatedAt"] : undefined,
      groupBy: viewData.type === "board" ? "status" : undefined
    };
    
    this.data.views.push(newView);
    return newView;
  }
}

// Export singleton instance
export const dataService = new DataService();