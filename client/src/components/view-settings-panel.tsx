import { useState } from "react";
import { IconButton } from "@atlaskit/button/new";
import CrossIcon from "@atlaskit/icon/core/cross";
import { Radio } from "@atlaskit/radio";
import Toggle from "@atlaskit/toggle";
import { token } from "@atlaskit/tokens";

interface ViewSettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ViewSettingsPanel({ isOpen, onClose }: ViewSettingsPanelProps) {
  const [hideDoneItems, setHideDoneItems] = useState(true);
  const [doneItemsDuration, setDoneItemsDuration] = useState("14");
  const [fieldToggles, setFieldToggles] = useState({
    account: false,
    accountManager: false,
    affectedHardware: false,
    amount: false,
    approvers: false,
    assignee: true,
    attendees: false,
    cardCover: false,
    category: false,
    components: false,
    confluenceItems: false,
    created: false,
    dueDate: false,
    endDate: false,
    labels: true,
    linkedWorkItems: false,
  });

  const handleFieldToggle = (field: string) => {
    setFieldToggles((prev) => ({
      ...prev,
      [field]: !prev[field as keyof typeof prev],
    }));
  };

  return (
    <div
      style={{
        width: isOpen ? "320px" : "0",
        backgroundColor: token("elevation.surface"),
        borderLeft: isOpen ? `1px solid ${token("color.border")}` : "none",
        display: "flex",
        flexDirection: "column",
        overflowY: "auto",
        flexShrink: 0,
        transition: "width 0.2s ease-in-out",
        overflow: isOpen ? "auto" : "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: token("space.200"),
          borderBottom: `1px solid ${token("color.border")}`,
          backgroundColor: token("elevation.surface"),
          minWidth: "320px",
        }}
      >
        <span style={{ fontSize: "16px", fontWeight: 600 }}>View settings</span>
        <IconButton
          icon={CrossIcon}
          label="Close"
          appearance="subtle"
          onClick={onClose}
        />
      </div>

      <div style={{ padding: token("space.300"), minWidth: "320px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: token("space.300"),
          }}
        >
          <span style={{ fontSize: "14px", fontWeight: 600 }}>
            Hide done work items
          </span>
          <Toggle
            isChecked={hideDoneItems}
            onChange={() => setHideDoneItems(!hideDoneItems)}
          />
        </div>

        <div style={{ marginBottom: token("space.400") }}>
          <div style={{ fontSize: "14px", marginBottom: token("space.200") }}>
            Select how long done work items appear for
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: token("space.100") }}>
            <Radio
              value="7"
              label="7 days"
              isChecked={doneItemsDuration === "7"}
              onChange={(e) => setDoneItemsDuration((e.target as HTMLInputElement).value)}
            />
            <Radio
              value="14"
              label="14 days"
              isChecked={doneItemsDuration === "14"}
              onChange={(e) => setDoneItemsDuration((e.target as HTMLInputElement).value)}
            />
            <Radio
              value="30"
              label="30 days"
              isChecked={doneItemsDuration === "30"}
              onChange={(e) => setDoneItemsDuration((e.target as HTMLInputElement).value)}
            />
            <Radio
              value="60"
              label="60 days"
              isChecked={doneItemsDuration === "60"}
              onChange={(e) => setDoneItemsDuration((e.target as HTMLInputElement).value)}
            />
          </div>
        </div>

        <div
          style={{
            borderTop: `1px solid ${token("color.border")}`,
            paddingTop: token("space.300"),
          }}
        >
          <div style={{ fontSize: "14px", fontWeight: 600, marginBottom: token("space.200") }}>
            Show fields
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: token("space.150") }}>
            {[
              { key: "account", label: "Account" },
              { key: "accountManager", label: "Account manager" },
              { key: "affectedHardware", label: "Affected hardware" },
              { key: "amount", label: "Amount" },
              { key: "approvers", label: "Approvers" },
              { key: "assignee", label: "Assignee" },
              { key: "attendees", label: "Attendees" },
              { key: "cardCover", label: "Card cover" },
              { key: "category", label: "Category" },
              { key: "components", label: "Components" },
              { key: "confluenceItems", label: "Confluence items" },
              { key: "created", label: "Created" },
              { key: "dueDate", label: "Due date" },
              { key: "endDate", label: "End date" },
              { key: "labels", label: "Labels" },
              { key: "linkedWorkItems", label: "Linked work items" },
            ].map((field) => (
              <div
                key={field.key}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: "14px" }}>{field.label}</span>
                <Toggle
                  isChecked={fieldToggles[field.key as keyof typeof fieldToggles]}
                  onChange={() => handleFieldToggle(field.key)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
