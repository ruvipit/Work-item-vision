import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { dataService } from "./data/data-service";
import { FilterConfig } from "../shared/types";

export async function registerRoutes(app: Express): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  // Jira data API routes
  app.get("/api/spaces", (req, res) => {
    const spaces = dataService.getSpaces();
    res.json(spaces);
  });

  app.get("/api/spaces/:spaceId", (req, res) => {
    const space = dataService.getSpace(req.params.spaceId);
    if (!space) {
      return res.status(404).json({ error: "Space not found" });
    }
    res.json(space);
  });

  app.get("/api/work-items", (req, res) => {
    const { spaceId, status, type, assignee, priority, labels, sprint, search } = req.query;
    
    let workItems = spaceId && spaceId !== 'all' 
      ? dataService.getWorkItemsBySpace(spaceId as string)
      : dataService.getAllWorkItems();

    const filters: FilterConfig = {};
    
    if (status) filters.status = Array.isArray(status) ? status as string[] : [status as string];
    if (type) filters.type = Array.isArray(type) ? type as string[] : [type as string];
    if (assignee) filters.assignee = Array.isArray(assignee) ? assignee as string[] : [assignee as string];
    if (priority) filters.priority = Array.isArray(priority) ? priority as string[] : [priority as string];
    if (labels) filters.labels = Array.isArray(labels) ? labels as string[] : [labels as string];
    if (sprint) filters.sprint = Array.isArray(sprint) ? sprint as string[] : [sprint as string];
    if (search) filters.searchText = search as string;

    workItems = dataService.filterWorkItems(workItems, filters);
    res.json(workItems);
  });

  app.get("/api/work-items/:id", (req, res) => {
    const workItem = dataService.getWorkItem(req.params.id);
    if (!workItem) {
      return res.status(404).json({ error: "Work item not found" });
    }
    res.json(workItem);
  });

  app.get("/api/people", (req, res) => {
    const people = dataService.getPeople();
    res.json(people);
  });

  app.get("/api/people/:id", (req, res) => {
    const person = dataService.getPerson(req.params.id);
    if (!person) {
      return res.status(404).json({ error: "Person not found" });
    }
    res.json(person);
  });

  app.get("/api/views", (req, res) => {
    const views = dataService.getViews();
    res.json(views);
  });

  app.get("/api/views/:id", (req, res) => {
    const view = dataService.getView(req.params.id);
    if (!view) {
      return res.status(404).json({ error: "View not found" });
    }
    res.json(view);
  });

  app.post("/api/views", (req, res) => {
    const { name, type, spaceId, boardId } = req.body;
    
    if (!name || !type || !spaceId) {
      return res.status(400).json({ error: "name, type, and spaceId are required" });
    }
    
    const validTypes = ["list", "board", "timeline", "calendar", "forms", "backlog"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: `Invalid view type. Must be one of: ${validTypes.join(', ')}` });
    }
    
    const newView = dataService.createView({ name, type, spaceId, boardId });
    res.status(201).json(newView);
  });

  app.patch("/api/spaces/:spaceId/views/order", (req, res) => {
    const { spaceId } = req.params;
    const { viewOrders } = req.body;
    
    if (!viewOrders || !Array.isArray(viewOrders)) {
      return res.status(400).json({ error: "viewOrders array is required" });
    }
    
    const updatedViews = dataService.updateViewOrder(spaceId, viewOrders);
    res.json(updatedViews);
  });

  // Teams API endpoints
  app.get("/api/teams", (req, res) => {
    const teams = dataService.getTeams();
    res.json(teams);
  });

  app.get("/api/teams/:id", (req, res) => {
    const team = dataService.getTeam(req.params.id);
    if (!team) {
      return res.status(404).json({ error: "Team not found" });
    }
    res.json(team);
  });

  // Boards API endpoints (Big B boards)
  app.get("/api/boards", (req, res) => {
    const { spaceId } = req.query;
    const boards = spaceId 
      ? dataService.getBoardsBySpace(spaceId as string)
      : dataService.getBoards();
    res.json(boards);
  });

  app.get("/api/boards/:id", (req, res) => {
    const board = dataService.getBoard(req.params.id);
    if (!board) {
      return res.status(404).json({ error: "Board not found" });
    }
    res.json(board);
  });

  app.get("/api/boards/:id/work-items", (req, res) => {
    const boardId = req.params.id;
    const workItems = dataService.getWorkItemsForBoard(boardId);
    res.json(workItems);
  });

  // Update work item status
  app.patch("/api/work-items/:id/status", (req, res) => {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }
    
    const updatedWorkItem = dataService.updateWorkItemStatus(req.params.id, status);
    if (!updatedWorkItem) {
      return res.status(404).json({ error: "Work item not found" });
    }
    
    res.json(updatedWorkItem);
  });

  // Update work item (general update)
  app.patch("/api/work-items/:id", (req, res) => {
    const updates = req.body;
    const updatedWorkItem = dataService.updateWorkItem(req.params.id, updates);
    
    if (!updatedWorkItem) {
      return res.status(404).json({ error: "Work item not found" });
    }
    
    res.json(updatedWorkItem);
  });

  const httpServer = createServer(app);

  return httpServer;
}
