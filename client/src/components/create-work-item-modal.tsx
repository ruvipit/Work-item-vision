/* eslint-disable import/no-extraneous-dependencies, @atlaskit/ui-styling-standard/enforce-style-prop */
import { useState } from "react";

import Button from "@atlaskit/button/new";
import Checkbox from "@atlaskit/checkbox";
import { Label } from "@atlaskit/form";
import LinkExternalIcon from "@atlaskit/icon/core/link-external";
import Modal, {
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalTitle,
} from "@atlaskit/modal-dialog";
import { Text } from "@atlaskit/primitives/compiled";
import Select from "@atlaskit/select";
import TextArea from "@atlaskit/textarea";
import Textfield from "@atlaskit/textfield";
import { token } from "@atlaskit/tokens";

interface CreateWorkItemModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateWorkItemModal({ isOpen, onClose }: CreateWorkItemModalProps) {
  const [project, setProject] = useState({ label: "Beyond gravity", value: "beyond-gravity" });
  const [workType, setWorkType] = useState({ label: "Task", value: "task" });
  const [status, setStatus] = useState({ label: "Backlog", value: "backlog" });
  const [summary, setSummary] = useState("");
  const [parent, setParent] = useState<{ label: string; value: string } | null>(null);
  const [description, setDescription] = useState("");
  const [createAnother, setCreateAnother] = useState(false);

  const handleCreate = () => {
    console.log("Creating work item:", {
      project,
      workType,
      status,
      summary,
      parent,
      description,
      createAnother,
    });
    
    if (!createAnother) {
      onClose();
    } else {
      setSummary("");
      setParent(null);
      setDescription("");
    }
  };

  if (!isOpen) return null;

  return (
    <Modal onClose={onClose} width="large">
      <ModalHeader>
        <ModalTitle>Create type</ModalTitle>
      </ModalHeader>
      <ModalBody>
            <div style={{ display: "flex", flexDirection: "column", gap: token("space.200") }}>
              <Text size="small" color="color.text.subtlest">
                Required fields are marked with an asterisk *
              </Text>

              <div data-testid="field-project">
                <Label htmlFor="project-select">Project*</Label>
                <Select
                  inputId="project-select"
                  value={project}
                  onChange={(newValue) => newValue && setProject(newValue)}
                  options={[
                    { label: "Beyond gravity", value: "beyond-gravity" },
                    { label: "Project Alpha", value: "project-alpha" },
                    { label: "Project Beta", value: "project-beta" },
                  ]}
                />
              </div>

              <div data-testid="field-work-type">
                <Label htmlFor="work-type-select">Work type*</Label>
                <Select
                  inputId="work-type-select"
                  value={workType}
                  onChange={(newValue) => newValue && setWorkType(newValue)}
                  options={[
                    { label: "Task", value: "task" },
                    { label: "Bug", value: "bug" },
                    { label: "Story", value: "story" },
                    { label: "Epic", value: "epic" },
                  ]}
                />
                <div style={{ marginTop: token("space.050") }}>
                  <a
                    href="#"
                    data-testid="link-work-fields-info"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: token("space.050"),
                      color: token("color.link"),
                      textDecoration: "none",
                    }}
                  >
                    <Text size="small">Learn more about work fields</Text>
                    <LinkExternalIcon label="" LEGACY_size="small" />
                  </a>
                </div>
              </div>

              <div data-testid="field-status">
                <Label htmlFor="status-select">Status</Label>
                <Select
                  inputId="status-select"
                  value={status}
                  onChange={(newValue) => newValue && setStatus(newValue)}
                  options={[
                    { label: "Backlog", value: "backlog" },
                    { label: "To Do", value: "todo" },
                    { label: "In Progress", value: "in-progress" },
                    { label: "Done", value: "done" },
                  ]}
                />
                <div style={{ marginTop: token("space.050") }} data-testid="text-status-help">
                  <Text size="small" color="color.text.subtlest">
                    This is the initial status upon creation
                  </Text>
                </div>
              </div>

              <div data-testid="field-summary">
                <Label htmlFor="summary-input">Summary*</Label>
                <Textfield
                  id="summary-input"
                  value={summary}
                  onChange={(e) => setSummary((e.target as HTMLInputElement).value)}
                  placeholder=""
                  data-testid="input-summary"
                />
              </div>

              <div data-testid="field-parent">
                <Label htmlFor="parent-select">Parent</Label>
                <Select
                  inputId="parent-select"
                  value={parent}
                  onChange={(newValue) => setParent(newValue)}
                  options={[
                    { label: "BG-1: Setup project infrastructure", value: "bg-1" },
                    { label: "BG-2: Design system integration", value: "bg-2" },
                    { label: "BG-3: API development", value: "bg-3" },
                  ]}
                  isClearable
                  placeholder="Select parent"
                />
                <div style={{ marginTop: token("space.050") }} data-testid="text-parent-help">
                  <Text size="small" color="color.text.subtlest">
                    Your work type hierarchy determines the work items you can select here
                  </Text>
                </div>
              </div>

              <div data-testid="field-description">
                <Label htmlFor="description-textarea">Description</Label>
                <TextArea
                  id="description-textarea"
                  value={description}
                  onChange={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
                  minimumRows={4}
                  placeholder=""
                  data-testid="textarea-description"
                />
              </div>

              <Checkbox
                isChecked={createAnother}
                onChange={(e) => setCreateAnother(e.target.checked)}
                label="Create another"
                data-testid="checkbox-create-another"
              />
            </div>
      </ModalBody>
      <ModalFooter>
        <Button appearance="subtle" onClick={onClose} testId="button-cancel">
          Cancel
        </Button>
        <Button appearance="primary" onClick={handleCreate} testId="button-create-submit">
          Create
        </Button>
      </ModalFooter>
    </Modal>
  );
}
