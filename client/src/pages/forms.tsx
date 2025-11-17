import { useState } from "react";
import Button, { IconButton } from "@atlaskit/button/new";
import AddIcon from "@atlaskit/icon/core/add";
import EditIcon from "@atlaskit/icon/core/edit";
import EyeOpenIcon from "@atlaskit/icon/core/eye-open";
import ShowMoreHorizontalIcon from "@atlaskit/icon/core/show-more-horizontal";
import TaskIcon from "@atlaskit/icon/core/task";
import LinkExternalIcon from "@atlaskit/icon/core/link-external";
import Lozenge from "@atlaskit/lozenge";
import { token } from "@atlaskit/tokens";
import { Main } from "@atlaskit/navigation-system/layout/main";
import { Root as PageLayoutRoot } from "@atlaskit/navigation-system/layout/root";

import { SideNavigation } from "../components/side-navigation";
import { TopNavigation } from "../components/top-navigation";

interface FormCard {
  id: string;
  title: string;
  backgroundColor: string;
  lastEdited: string;
  editedBy: string;
  submissions: number;
}

const formCards: FormCard[] = [
  {
    id: "1",
    title: "Work Request",
    backgroundColor: "#F5CD47",
    lastEdited: "7 minutes ago",
    editedBy: "you",
    submissions: 42,
  },
  {
    id: "2",
    title: "New Task Submission",
    backgroundColor: "#8B7FF4",
    lastEdited: "2 minutes ago",
    editedBy: "you",
    submissions: 28,
  },
  {
    id: "3",
    title: "Bug Report",
    backgroundColor: "#36B6C8",
    lastEdited: "1 day ago",
    editedBy: "you",
    submissions: 156,
  },
  {
    id: "4",
    title: "IT Support Request",
    backgroundColor: "#4C9AFF",
    lastEdited: "3 days ago",
    editedBy: "you",
    submissions: 89,
  },
  {
    id: "5",
    title: "Feature Request",
    backgroundColor: "#F5CD47",
    lastEdited: "7 days ago",
    editedBy: "you",
    submissions: 64,
  },
  {
    id: "6",
    title: "Asset Request",
    backgroundColor: "#8B7FF4",
    lastEdited: "2 days ago",
    editedBy: "you",
    submissions: 31,
  },
];

export default function Forms() {
  const [isSideNavCollapsed, setIsSideNavCollapsed] = useState(false);

  const toggleSidebar = () => {
    setIsSideNavCollapsed(!isSideNavCollapsed);
  };

  return (
    <PageLayoutRoot>
      <TopNavigation isCollapsed={isSideNavCollapsed} toggleSidebar={toggleSidebar} />
      <SideNavigation isCollapsed={isSideNavCollapsed} />
      <Main>
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          height: "100%",
          backgroundColor: token("elevation.surface"),
        }}>
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: `${token("space.200")} ${token("space.300")}`,
              borderBottom: `1px solid ${token("color.border")}`,
            }}
          >
            <div style={{ 
              fontSize: "20px", 
              fontWeight: 600,
              color: token("color.text"),
            }}>
              Forms
            </div>
            <Button appearance="primary" iconBefore={AddIcon}>
              Create form
            </Button>
          </div>

          {/* Forms Grid */}
          <div style={{ 
            padding: token("space.400"),
            overflowY: "auto",
          }}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
              gap: token("space.300"),
              maxWidth: "1200px",
            }}>
              {formCards.map((form) => (
                <div
                  key={form.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    backgroundColor: token("elevation.surface"),
                    border: `1px solid ${token("color.border")}`,
                    borderRadius: token("border.radius"),
                    overflow: "hidden",
                    cursor: "pointer",
                    transition: "box-shadow 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = token("elevation.shadow.raised");
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {/* Form Icon/Preview Area */}
                  <div
                    style={{
                      height: "180px",
                      backgroundColor: form.backgroundColor,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      position: "relative",
                    }}
                  >
                    {/* Form Preview Icon */}
                    <div
                      style={{
                        width: "120px",
                        height: "140px",
                        backgroundColor: "rgba(255, 255, 255, 0.9)",
                        borderRadius: token("border.radius"),
                        padding: token("space.200"),
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                        display: "flex",
                        flexDirection: "column",
                        gap: token("space.100"),
                      }}
                    >
                      {/* Simulated form fields */}
                      <div style={{ 
                        height: "8px", 
                        backgroundColor: "rgba(0, 0, 0, 0.1)",
                        borderRadius: "2px",
                        width: "80%",
                      }} />
                      <div style={{ 
                        height: "4px", 
                        backgroundColor: "rgba(0, 0, 0, 0.05)",
                        borderRadius: "2px",
                        width: "100%",
                      }} />
                      <div style={{ 
                        height: "4px", 
                        backgroundColor: "rgba(0, 0, 0, 0.05)",
                        borderRadius: "2px",
                        width: "100%",
                      }} />
                      <div style={{ 
                        height: "8px", 
                        backgroundColor: "rgba(0, 0, 0, 0.1)",
                        borderRadius: "2px",
                        width: "60%",
                        marginTop: token("space.100"),
                      }} />
                      <div style={{ 
                        height: "4px", 
                        backgroundColor: "rgba(0, 0, 0, 0.05)",
                        borderRadius: "2px",
                        width: "100%",
                      }} />
                      <div style={{ 
                        height: "4px", 
                        backgroundColor: "rgba(0, 0, 0, 0.05)",
                        borderRadius: "2px",
                        width: "100%",
                      }} />
                    </div>
                  </div>

                  {/* Form Details */}
                  <div style={{ padding: token("space.200") }}>
                    <div style={{
                      fontSize: "16px",
                      fontWeight: 600,
                      color: token("color.text"),
                      marginBottom: token("space.100"),
                    }}>
                      {form.title}
                    </div>
                    
                    <div style={{
                      fontSize: "12px",
                      color: token("color.text.subtle"),
                      marginBottom: token("space.150"),
                    }}>
                      Last edited {form.lastEdited} by {form.editedBy}
                    </div>

                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: token("space.150"),
                    }}>
                      <a
                        href="#"
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: token("space.050"),
                          fontSize: "12px",
                          color: token("color.link"),
                          textDecoration: "none",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.textDecoration = "underline";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.textDecoration = "none";
                        }}
                      >
                        View submitted
                        <LinkExternalIcon label="" size="small" />
                      </a>

                      <div style={{ display: "flex", alignItems: "center", gap: token("space.200") }}>
                        <div style={{ 
                          display: "flex", 
                          alignItems: "center", 
                          gap: token("space.050"),
                        }}>
                          <TaskIcon label="" size="small" color={token("color.icon.subtle")} />
                          <span style={{ 
                            fontSize: "12px",
                            color: token("color.text.subtle"),
                          }}>
                            {form.submissions}
                          </span>
                        </div>
                        
                        <IconButton
                          icon={ShowMoreHorizontalIcon}
                          label="More actions"
                          appearance="subtle"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Main>
    </PageLayoutRoot>
  );
}
