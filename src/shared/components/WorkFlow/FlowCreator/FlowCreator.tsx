import React, { useState, useCallback, useRef } from "react";
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MarkerType,
  NodeTypes,
  Connection,
  Edge,
  BackgroundVariant,
  Node,
  useReactFlow,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import styles from "./FlowCreator.module.css";
import CustomNode from "../Nodes/CustomNode/CustomNode";
import {
  FlowNode,
  FormValues,
  NodeOption,
  Draft,
  HistoryEntry,
} from "../../../utilities/types/nodeOptions";
import {
  NODE_OPTIONS,
  OPTION_TO_OPTION_MAP,
  FORM_COMPONENT_MAP,
} from "../../../utilities/constants/shared.constant";
import Sidebar from "../Sidebar/Sidebar";
import Button from "../../Buttons/Button";
import { DnDProvider, useDnD } from "../../../../store/DnDContext";
import { ArrowEdge, LineEdge } from "../../../utilities/assets/shared.assets";
import { ResourcePopup } from "../ResourcePopup/ResourcePopup";
import { handlePopoverMenuClose } from "../../../utilities/functions/popoverMenuClose";

// Define custom arrowhead properties
const customArrowhead = {
  type: MarkerType.Arrow,
  color: "#7859ED",
  width: 14,
  height: 14,
  strokeWidth: 1,
};

const initialNodes: FlowNode[] = [
  {
    id: "1",
    type: "custom",
    position: { x: 100, y: 100 },
    data: {
      label: "",
      hasPlusIcons: true,
      hasMenu: false,
      options: [],
    },
  },
];

const WorkFlowCreator: React.FC = () => {
  const [nodes, setNodes, onNodesChange] =
    useNodesState<FlowNode>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [edgeType, setEdgeType] = useState<"arrow" | "line">("arrow");
  const [openMenuNodeId, setOpenMenuNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [resourceName, setResourceName] = useState<string>("");
  const [flowName, setFlowName] = useState<string>("");
  const [flowDescription, setFlowDescription] = useState<string>("");
  const nodeIdCounter = useRef(2);
  const sourceNodeAddCount = useRef<Map<string, number>>(new Map());
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const [type] = useDnD();
  const [showResourcePopup, setShowResourcePopup] = useState(true); // State for popup

  const addHistoryEntry = useCallback(
    <T extends HistoryEntry["details"]>(action: string, details: T) => {
      setHistory((prev) => [
        ...prev,
        {
          action,
          timestamp: new Date().toISOString(),
          details,
        },
      ]);
    },
    []
  );

  const saveDraft = useCallback(async () => {
    const draft: Draft = {
      version: "1.0",
      timestamp: new Date().toISOString(),
      nodes,
      edges,
      edgeType,
      history,
      flowName,
      flowDescription,
    };

    console.log("Draft JSON:", JSON.stringify(draft, null, 2));

    try {
      const response = await fetch("https://fake-api.example.com/save-draft", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draft),
      });

      if (!response.ok) {
        throw new Error(`API call failed with status ${response.status}`);
      }

      const result = await response.json();
      console.log("API Response:", result);
      addHistoryEntry("save_draft", { draft, apiResponse: result });
    } catch (error) {
      console.error("API Error:", error);
      addHistoryEntry("save_draft", { draft, apiError: String(error) });
    }
  }, [
    nodes,
    edges,
    edgeType,
    history,
    flowName,
    flowDescription,
    addHistoryEntry,
  ]);

  const loadDraft = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const draft: Draft = JSON.parse(e.target?.result as string);
          if (draft.version !== "1.0") {
            alert("Unsupported draft version");
            return;
          }
          setNodes(draft.nodes);
          setEdges(draft.edges);
          setEdgeType(draft.edgeType);
          setHistory(draft.history);
          setFlowName(draft.flowName || "");
          setFlowDescription(draft.flowDescription || "");
          nodeIdCounter.current =
            Math.max(...draft.nodes.map((n) => parseInt(n.id, 10))) + 1;
          addHistoryEntry("load_draft", { draft });
        } catch (error) {
          alert("Error loading draft: Invalid JSON");
          console.error(error);
        }
      };
      reader.readAsText(file);
    },
    [setNodes, setEdges, addHistoryEntry]
  );

  const handleCancel = useCallback(() => {
    setNodes(initialNodes);
    setEdges([]);
    setEdgeType("arrow");
    setHistory([]);
    setFlowName("");
    setFlowDescription("");
    setOpenMenuNodeId(null);
    nodeIdCounter.current = 2;
    sourceNodeAddCount.current.clear();
    addHistoryEntry("cancel", { value: "" });
  }, [setNodes, setEdges, addHistoryEntry]);

  const handleCreateWorkflow = useCallback(() => {
    console.log(
      "Create Workflow clicked - implement workflow creation logic here"
    );
    addHistoryEntry("create_workflow", { flowName, flowDescription });
  }, [flowName, flowDescription, addHistoryEntry]);

  const setEdgeTypeArrow = useCallback(() => {
    setEdgeType("arrow");
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        markerEnd: customArrowhead,
      }))
    );
    addHistoryEntry("set_edge_type", { edgeType: "arrow" });
  }, [setEdges, addHistoryEntry]);

  const setEdgeTypeLine = useCallback(() => {
    setEdgeType("line");
    setEdges((eds) =>
      eds.map((edge) => ({
        ...edge,
        markerEnd: undefined,
      }))
    );
    addHistoryEntry("set_edge_type", { edgeType: "line" });
  }, [setEdges, addHistoryEntry]);

  const handleOpenMenu = useCallback((nodeId: string) => {
    setOpenMenuNodeId(nodeId);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setOpenMenuNodeId(null);
  }, []);

  const handleUpdateNode = useCallback(
    (nodeId: string, updatedData: Partial<FlowNode["data"]>) => {
      return new Promise<void>((resolve) => {
        setNodes((nds) => {
          const updatedNodes = nds.map((node) => {
            if (node.id === nodeId) {
              const updatedNode = {
                ...node,
                data: { ...node.data, ...updatedData },
              };
              addHistoryEntry("update_node", {
                nodeId,
                updatedData,
                previousData: node.data,
                updatedNode,
              });
              return updatedNode;
            }
            return node;
          });
          resolve();
          return updatedNodes;
        });
      });
    },
    [setNodes, addHistoryEntry]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => {
        const nodeToDelete = nds.find((n) => n.id === nodeId);
        if (!nodeToDelete) return nds;
        addHistoryEntry("delete_node", {
          nodeId,
          nodeData: nodeToDelete,
          connectedEdges: edges.filter(
            (e) => e.source === nodeId || e.target === nodeId
          ),
        });
        return nds.filter((n) => n.id !== nodeId);
      });
      setEdges((eds) =>
        eds.filter((e) => e.source !== nodeId && e.target !== nodeId)
      );
    },
    [setNodes, setEdges, edges, addHistoryEntry]
  );

  const handleAddNodes = useCallback(
    (
      sourceNodeId: string,
      newNodesData: {
        label: string;
        position: { x: number; y: number };
        hasMenu?: boolean;
        options?: NodeOption[];
      }[]
    ) => {
      return new Promise<void>((resolve) => {
        const sourceNode = nodes.find((n) => n.id === sourceNodeId);
        if (!sourceNode) {
          resolve();
          return;
        }

        const newNodes: FlowNode[] = [];
        const newEdges: Edge[] = [];

        const currentAddCount =
          sourceNodeAddCount.current.get(sourceNodeId) || 0;
        const totalNodesToAdd = newNodesData.length;
        sourceNodeAddCount.current.set(
          sourceNodeId,
          currentAddCount + totalNodesToAdd
        );

        const xOffset = 350;
        const yOffset = 100;

        const siblingNodes = edges
          .filter((edge) => edge.source === sourceNodeId)
          .map((edge) => nodes.find((node) => node.id === edge.target))
          .filter(Boolean) as FlowNode[];

        const baseX = sourceNode.position.x + xOffset;
        let baseY: number;

        if (siblingNodes.length === 0) {
          baseY = sourceNode.position.y;
        } else {
          const lowestSibling = siblingNodes.reduce((prev, current) =>
            prev.position.y > current.position.y ? prev : current
          );
          baseY = lowestSibling.position.y + yOffset;
        }

        newNodesData.forEach((nodeData, index) => {
          const newNodeId = String(nodeIdCounter.current++);
          const newNodeLabel = nodeData.label;
          const defaultOptions =
            nodeData.options ||
            OPTION_TO_OPTION_MAP[newNodeLabel] ||
            OPTION_TO_OPTION_MAP.default;

          const position = {
            x: baseX,
            y: baseY + index * yOffset,
          };

          const newNode: FlowNode = {
            id: newNodeId,
            type: "custom",
            position,
            data: {
              id: newNodeId,
              label: newNodeLabel,
              hasPlusIcons: true,
              hasMenu: nodeData.hasMenu ?? true,
              options: defaultOptions,
            },
          };

          const newEdge: Edge = {
            id: `${sourceNodeId}-${newNodeId}`,
            source: sourceNodeId,
            target: newNodeId,
            type: "smoothstep",
            markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
            style: {
              strokeWidth: 2,
              stroke: "#7859ED",
            },
          };

          newNodes.push(newNode);
          newEdges.push(newEdge);

          addHistoryEntry("add_node", {
            sourceNodeId,
            newNodeId,
            label: newNode.data.label,
            position: newNode.position,
            formValues: undefined,
            option: { id: `option-${newNodeId}`, label: newNodeLabel },
            edge: newEdge,
          });
        });

        setNodes((nds) => [...nds, ...newNodes]);
        setEdges((eds) => [...eds, ...newEdges]);
        resolve();
      });
    },
    [nodes, edges, setNodes, setEdges, edgeType, addHistoryEntry]
  );

  const handleNodeClick = useCallback(
    (nodeLabel: string) => {
      const nodesWithoutOutgoing = nodes.filter(
        (node) => !edges.some((edge) => edge.source === node.id)
      );

      let parentNode: FlowNode | undefined;
      if (nodesWithoutOutgoing.length > 0) {
        parentNode = nodesWithoutOutgoing.reduce((prev, curr) =>
          prev.position.y < curr.position.y ? prev : curr
        );
      } else {
        parentNode = nodes[0];
      }

      if (!parentNode) return;

      const xOffset = 300;
      const yOffset = 100;

      const siblingNodes = edges
        .filter((edge) => edge.source === parentNode.id)
        .map((edge) => nodes.find((node) => node.id === edge.target))
        .filter(Boolean) as FlowNode[];

      const position = {
        x: parentNode.position.x + xOffset,
        y:
          siblingNodes.length > 0
            ? Math.max(...siblingNodes.map((node) => node.position.y)) + yOffset
            : parentNode.position.y,
      };

      const nodeOption = NODE_OPTIONS.find(
        (option) => option.label === nodeLabel
      );
      const defaultOptions =
        OPTION_TO_OPTION_MAP[nodeLabel] || OPTION_TO_OPTION_MAP.default;

      const newNodeId = String(nodeIdCounter.current++);
      const newNode: FlowNode = {
        id: newNodeId,
        type: "custom",
        position,
        data: {
          label: nodeLabel,
          hasPlusIcons: nodeOption ? nodeOption.hasPlusIcons : true,
          hasMenu: nodeOption ? nodeOption.hasMenu : true,
          options: defaultOptions,
        },
      };

      const newEdge: Edge = {
        id: `${parentNode.id}-${newNodeId}`,
        source: parentNode.id,
        target: newNodeId,
        type: "smoothstep",
        markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
        style: {
          strokeWidth: 2,
          stroke: "#7859ED",
        },
      };

      setNodes((nds) => {
        const updatedNodes = [...nds, newNode];
        addHistoryEntry("add_node_click", {
          newNodeId,
          label: newNode.data.label,
          position: newNode.position,
          sourceNodeId: parentNode.id,
          edge: newEdge,
        });
        return updatedNodes;
      });

      setEdges((eds) => [...eds, newEdge]);
    },
    [nodes, edges, setNodes, setEdges, edgeType, addHistoryEntry]
  );

  const handleAddNode = useCallback(
    (sourceNodeId: string, option: NodeOption, formValues?: FormValues) => {
      return new Promise<void>((resolve) => {
        const sourceNode = nodes.find((n) => n.id === sourceNodeId);
        if (!sourceNode) {
          resolve();
          return;
        }

        const newNodeId = String(nodeIdCounter.current++);

        const xOffset = 300;
        const yOffset = 100;

        const siblingNodes = edges
          .filter((edge) => edge.source === sourceNodeId)
          .map((edge) => nodes.find((node) => node.id === edge.target))
          .filter(Boolean) as FlowNode[];

        let newX: number, newY: number;

        const newNodeLabel = formValues?.name || option.label;
        const defaultOptions =
          OPTION_TO_OPTION_MAP[newNodeLabel] || OPTION_TO_OPTION_MAP.default;
        const newNodeOptions = formValues?.customOptions || defaultOptions;

        if (newNodeLabel === "End") {
          const nonEndNodes = nodes.filter((node) => node.data.label !== "End");
          if (nonEndNodes.length === 0) {
            newX = sourceNode.position.x + xOffset;
            newY = sourceNode.position.y;
          } else {
            const minX = Math.min(
              ...nonEndNodes.map((node) => node.position.x)
            );
            const maxX = Math.max(
              ...nonEndNodes.map((node) => node.position.x)
            );
            const minY = Math.min(
              ...nonEndNodes.map((node) => node.position.y)
            );
            const maxY = Math.max(
              ...nonEndNodes.map((node) => node.position.y)
            );

            newX = maxX + 400;
            newY = (minY + maxY) / 2;
          }
        } else {
          if (siblingNodes.length === 0) {
            newX = sourceNode.position.x + xOffset;
            newY = sourceNode.position.y;
          } else {
            const lowestSibling = siblingNodes.reduce((prev, current) =>
              prev.position.y > current.position.y ? prev : current
            );
            newX = lowestSibling.position.x;
            newY = lowestSibling.position.y + yOffset;
          }
        }

        const newNode: FlowNode = {
          id: newNodeId,
          type: "custom",
          position: { x: newX, y: newY },
          data: {
            label: newNodeLabel,
            description: formValues?.description,
            hasPlusIcons: option.hasPlusIcons ?? true,
            hasMenu: option.hasMenu ?? true,
            options: newNodeOptions,
          },
        };

        const newEdge: Edge = {
          id: `${sourceNodeId}-${newNodeId}`,
          source: sourceNodeId,
          target: newNodeId,
          type: "smoothstep",
          markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
          style: {
            strokeWidth: 2,
            stroke: "#7859ED",
          },
        };

        let updatedEdges = [newEdge];

        if (newNodeLabel === "End") {
          const nodesWithoutOutgoingEdges = nodes.filter(
            (node) =>
              !edges.some((edge) => edge.source === node.id) &&
              node.id !== sourceNodeId &&
              node.data.label !== "End"
          );

          const endNodeEdges: Edge[] = nodesWithoutOutgoingEdges.map(
            (node) => ({
              id: `${node.id}-${newNodeId}`,
              source: node.id,
              target: newNodeId,
              type: "smoothstep",
              markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
              style: {
                strokeWidth: 2,
                stroke: "#7859ED",
              },
            })
          );

          updatedEdges = [...updatedEdges, ...endNodeEdges];
        }

        setNodes((nds) => {
          const updatedNodes = [...nds, newNode];
          addHistoryEntry("add_node", {
            sourceNodeId,
            newNodeId,
            label: newNode.data.label,
            position: newNode.position,
            formValues,
            option,
            edge: newEdge,
          });
          return updatedNodes;
        });
        setEdges((eds) => {
          const finalEdges = [...eds, ...updatedEdges];
          resolve();
          return finalEdges;
        });
      });
    },
    [nodes, edges, setNodes, setEdges, edgeType, addHistoryEntry]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!type) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNodeId = String(nodeIdCounter.current++);
      const nodeOption = NODE_OPTIONS.find((option) => option.label === type);
      const defaultOptions =
        OPTION_TO_OPTION_MAP[type] || OPTION_TO_OPTION_MAP.default;

      const newNode: FlowNode = {
        id: newNodeId,
        type: "custom",
        position,
        data: {
          label: type,
          hasPlusIcons: nodeOption ? nodeOption.hasPlusIcons : true,
          hasMenu: nodeOption ? nodeOption.hasMenu : false,
          options: defaultOptions,
        },
      };

      setNodes((nds) => {
        const updatedNodes = [...nds, newNode];
        addHistoryEntry("add_node_dnd", {
          newNodeId,
          label: newNode.data.label,
          position: newNode.position,
        });
        return updatedNodes;
      });
    },
    [screenToFlowPosition, type, setNodes, addHistoryEntry]
  );

  const getPopupContent = useCallback(
    (node: FlowNode) => {
      const handleOptionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const optionId = e.target.value;
        const isChecked = e.target.checked;
        const currentOptions = node.data.options || [];
        let updatedOptions: NodeOption[];

        if (isChecked) {
          const optionToAdd = NODE_OPTIONS.find((opt) => opt.id === optionId);
          if (
            optionToAdd &&
            !currentOptions.some((opt) => opt.id === optionId)
          ) {
            updatedOptions = [...currentOptions, optionToAdd];
          } else {
            updatedOptions = currentOptions;
          }
        } else {
          updatedOptions = currentOptions.filter((opt) => opt.id !== optionId);
        }

        handleUpdateNode(node.id, { options: updatedOptions });
      };

      const handleSubmit = async (nodeId: string, values: any) => {
        switch (node.data.label) {
          case "Customer":
            await handleUpdateNode(nodeId, {
              customerName: values.customerName,
              customerId: values.customerId,
            });
            break;
          case "Draft Submit":
            await handleUpdateNode(nodeId, {
              draftTitle: values.draftTitle,
              submittedBy: values.submittedBy,
            });
            break;
          case "Send for Approval": {
            await handleUpdateNode(nodeId, {
              days: values.days,
              approvers: values.approvers,
              threshold: values.threshold,
            });
            const numApprovers = Number(values.approvers);
            if (numApprovers > 0) {
              const xOffset = 250;
              const yOffset = 100;
              const nodePosition = node.position || { x: 0, y: 0 };
              const approverOptions = OPTION_TO_OPTION_MAP["Approver"] || [];
              const newNodesData = Array.from(
                { length: numApprovers },
                (_, index) => ({
                  label: "Approver",
                  position: {
                    x: nodePosition.x + xOffset,
                    y: nodePosition.y + index * yOffset,
                  },
                  hasMenu: true,
                  options: approverOptions,
                })
              );
              await handleAddNodes(nodeId, newNodesData);
            }
            break;
          }
          case "Approver":
            await handleUpdateNode(nodeId, {
              approverSummary: `${values.individuals.length} individuals | ${values.designations.length} designations`,
              individuals: values.individuals,
              designations: values.designations,
            });
            break;
          case "SLA Breach":
            await handleUpdateNode(nodeId, {
              sendNotifications: values.sendNotifications,
              frequency: values.frequency,
              repeatEvery: values.repeatEvery,
              status: values.status,
            });
            break;
          case "Rejected":
            await handleUpdateNode(nodeId, {
              rejectionReason: values.rejectionReason,
              reassignedTo: values.reassignedTo,
            });
            break;
          case "Approved":
            await handleUpdateNode(nodeId, {
              approvedBy: values.approvedBy,
              approvalDate: values.approvalDate,
            });
            break;
          case "Notification":
            await handleUpdateNode(nodeId, {
              recipient: values.recipient,
              message: values.message,
            });
            break;
          case "End":
            break;
          default:
            console.warn(
              `No onSubmit handler defined for node type: ${node.data.label}`
            );
            break;
        }
      };

      const FormComponent =
        FORM_COMPONENT_MAP[node.data.label] || FORM_COMPONENT_MAP.default;

      const formProps = {
        nodeId: node.id,
        onSubmit: handleSubmit,
        onClose: handleCloseMenu,
        ...(node.data.label === "Customer" && {
          initialCustomerName: node.data.customerName || "",
          initialCustomerId: node.data.customerId || "",
        }),
        ...(node.data.label === "Draft Submit" && {
          initialDraftTitle: node.data.draftTitle || "",
          initialSubmittedBy: node.data.submittedBy || "",
        }),
        ...(node.data.label === "Send for Approval" && {
          initialDays: node.data.days || 3,
          initialApprovers: node.data.approvers || 5,
          initialThreshold: node.data.threshold || 50,
        }),
        ...(node.data.label === "Approver" && {
          initialApproverName: node.data.approverName || "",
          initialDecisionDeadline: node.data.decisionDeadline || "",
        }),
        ...(node.data.label === "SLA Breach" && {
          initialBreachReason: node.data.breachReason || "",
          initialEscalationLevel: node.data.escalationLevel || "",
        }),
        ...(node.data.label === "Rejected" && {
          initialRejectionReason: node.data.rejectionReason || "",
          initialReassignedTo: node.data.reassignedTo || "",
        }),
        ...(node.data.label === "Approved" && {
          initialApprovedBy: node.data.approvedBy || "",
          initialApprovalDate: node.data.approvalDate || "",
        }),
        ...(node.data.label === "Notification" && {
          initialRecipient: node.data.recipient || "",
          initialMessage: node.data.message || "",
        }),
      };

      return (
        <div className={styles.popupContent}>
          <FormComponent {...formProps} />
        </div>
      );
    },
    [handleUpdateNode, handleAddNodes, handleCloseMenu]
  );

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => {
        const newEdge: Edge = {
          ...params,
          id: `${params.source}-${params.target}`,
          type: "smoothstep",
          markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
          style: {
            strokeWidth: 2,
            stroke: "#7859ED",
          },
        };
        addHistoryEntry("add_edge", {
          edgeId: newEdge.id,
          source: newEdge.source,
          target: newEdge.target,
          type: newEdge.type,
          markerEnd: edgeType,
        });
        return [...eds, newEdge];
      });
    },
    [edgeType, setEdges, addHistoryEntry]
  );

  const nodeTypes: NodeTypes = {
    custom: (props: Node<FlowNode["data"]>) => (
      <CustomNode
        {...props}
        onAddNode={handleAddNode}
        onOpenMenu={handleOpenMenu}
        onCloseMenu={handleCloseMenu}
        isMenuOpen={openMenuNodeId === props.id}
        popupContent={
          openMenuNodeId === props.id ? getPopupContent(props) : null
        }
        onDeleteNode={handleDeleteNode}
      />
    ),
  };

  const handleSelectResource = useCallback(
    (resource: string) => {
      setResourceName(resource);
      setNodes((nds) => {
        const updatedNodes = nds.map((node, index) => {
          if (index === 0) {
            const defaultOptions =
              OPTION_TO_OPTION_MAP[resource] || OPTION_TO_OPTION_MAP.default;
            return {
              ...node,
              data: {
                ...node.data,
                label: resource,
                options: defaultOptions,
              },
            };
          }
          return node;
        });
        addHistoryEntry("select_resource", { resource, nodeId: "1" });
        return updatedNodes;
      });
    },
    [setNodes, addHistoryEntry]
  );

  return (
    <div className={styles.container} ref={reactFlowWrapper}>
      <div className={styles.sidebar}>
        <Sidebar
          handleEditResource={() => setShowResourcePopup(true)}
          resource={resourceName}
          flowName={flowName}
          setFlowName={setFlowName}
          flowDescription={flowDescription}
          setFlowDescription={setFlowDescription}
          onNodeClick={handleNodeClick}
        />
      </div>
      <div className={styles.main}>
        <header className={styles.header}>
          <button
            className={`${styles.headerButton} ${
              edgeType === "arrow" ? styles.active : ""
            }`}
            onClick={setEdgeTypeArrow}
          >
            <img src={ArrowEdge} /> Arrow
          </button>
          <button
            className={`${styles.headerButton} ${
              edgeType === "line" ? styles.active : ""
            }`}
            onClick={setEdgeTypeLine}
          >
            <img src={LineEdge} /> Line
          </button>
        </header>
        <div className={styles.canvas}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            maxZoom={1}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDragOver={onDragOver}
            onDrop={onDrop}
            nodeTypes={nodeTypes}
            fitView
            className={styles.flow}
            defaultEdgeOptions={{
              type: "smoothstep",
              markerEnd: edgeType === "arrow" ? customArrowhead : undefined,
            }}
            onNodeClick={handlePopoverMenuClose}
            onPaneClick={handlePopoverMenuClose}
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          </ReactFlow>
        </div>
      </div>
      <footer className={styles.footer}>
        <div className={styles.footerButtons}>
          <Button variant="secondary" onClick={handleCancel}>
            Cancel
          </Button>
          <Button variant="secondary" onClick={saveDraft}>
            Save Draft
          </Button>
          <Button onClick={handleCreateWorkflow}>Create Workflow</Button>
        </div>
      </footer>
      <ResourcePopup
        isActive={showResourcePopup}
        onClose={() => setShowResourcePopup(false)}
        onSelectResource={handleSelectResource}
      />
    </div>
  );
};

const WrappedFlowCreator = () => (
  <ReactFlowProvider>
    <DnDProvider>
      <WorkFlowCreator />
    </DnDProvider>
  </ReactFlowProvider>
);

export default WrappedFlowCreator;
