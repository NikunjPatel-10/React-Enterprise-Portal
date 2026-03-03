import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  MarkerType,
  BackgroundVariant,
  Node,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import styles from "./RolesSetup.module.css";
import SearchBar from "../../shared/components/Inputs/SearchBar/SearchBar";
import SelectInput from "../../shared/components/Inputs/SelectInput/SelectInput";
import Button from "../../shared/components/Buttons/Button";
import PopoverMenu from "../../shared/components/Popover/Popover";
import {
  AddCircular,
  Download,
  Filter,
  LineEdge,
} from "../../shared/utilities/assets/shared.assets";

import FiltersDrawer from "../DepartmentSetup/FiltersDrawer/FiltersDrawer";
import RoleNode from "./RoleNode/RoleNode";
import { getAllRoleGroups } from "../../shared/utilities/services/shared.service";
import DetailsDrawer from "./DetailsDrawer/RoleDetailsDrawer";
import { handlePopoverMenuClose } from "../../shared/utilities/functions/popoverMenuClose";
import {useBreadcrumb} from "../../store/breadcrumbContext.tsx";
import {ROUTE_LABELS} from "../../shared/components/BreadCrumb/BreadCrumb.tsx";
import {ROUTES} from "../../core/utilities/constants/routes.tsx";

interface RoleNodeData {
  type: "group" | "menu" | "submenu" | "role";
  children: string[];
  id?: string;
  groupName?: string;
  menuName?: string;
  subMenuName?: string;
  roleName?: string;
  groupCode?: string;
  childCount?: number;
  onViewDetails?: (data: RoleNodeData) => void;
}

interface RoleNode extends Node {
  data: RoleNodeData;
}

const RoleSetup = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);
  const [totalGroups, setTotalGroups] = useState(0);
  const [totalMenus, setTotalMenus] = useState(0);
  const [totalSubMenus, setTotalSubMenus] = useState(0);
  const [totalRoles, setTotalRoles] = useState(0);
  const [allRoleGroupData, setAllRoleGroupData] = useState([]);
  const navigate = useNavigate()

  const { setBreadcrumbs } = useBreadcrumb(); // Add breadcrumb hook

  // Set breadcrumbs on component mount
  useEffect(() => {
    const breadcrumbs = [
      { label: ROUTE_LABELS[ROUTES.HOME], link: ROUTES.HOME },
      {
        label: ROUTE_LABELS[ROUTES.ROLES_SETUP] , // Fallback label if not defined
        link: ROUTES.ROLES_SETUP ,
        active: true,
      },
    ];
    setBreadcrumbs(breadcrumbs);
  }, [setBreadcrumbs]);


  useEffect(() => {
    const getAllGroups = async () => {
      const roleGroupPayload = {
        searchText: "",
        groupId: null,
        fieldType: null,
        fieldId: null,
        level: 4,
      };
      try {
        const response = await getAllRoleGroups(roleGroupPayload);
        const res = response.data;
        if (res.rcode === 200) {
          if (response?.data) {
            setAllRoleGroupData(response?.data?.rdata);
            console.log("Role Groups Data:", response?.data?.rdata);
          }
        }
      } catch (error) {
        console.log(error);
      }
    };
    getAllGroups();
  }, []);

  useEffect(() => {
    if (!allRoleGroupData || allRoleGroupData.length === 0) return;
    const initialNodes: RoleNode[] = [];
    const nodeMap = new Map<string, RoleNode>();
    allRoleGroupData &&
      allRoleGroupData.forEach((group: any) => {
        const groupNode: RoleNode = {
          id: `${group.groupId}`,
          type: "custom",
          data: {
            type: "group",
            groupName: group.groupName,
            groupCode: group.groupCode,
            children: group.menuDtoList.map((menu) => `menu-${menu.menuId}`),
          },
          position: { x: 0, y: 0 },
        };
        initialNodes.push(groupNode);
        nodeMap.set(groupNode.id, groupNode);

        group.menuDtoList.forEach((menu) => {
          const menuNode: RoleNode = {
            id: `menu-${menu.menuId}`,
            type: "custom",
            data: {
              type: "menu",
              menuName: menu.menuName,
              children: menu.subMenus.map((sub) => `submenu-${sub.subMenuId}`),
            },
            position: { x: 0, y: 0 },
          };
          initialNodes.push(menuNode);
          nodeMap.set(menuNode.id, menuNode);

          menu.subMenus.forEach((subMenu) => {
            const subMenuNode: RoleNode = {
              id: `submenu-${subMenu.subMenuId}`,
              type: "custom",
              data: {
                type: "submenu",
                subMenuName: subMenu.subMenuName,
                children: subMenu.roles.map((role) => `role-${role.roleId}`),
              },
              position: { x: 0, y: 0 },
            };
            initialNodes.push(subMenuNode);
            nodeMap.set(subMenuNode.id, subMenuNode);

            subMenu.roles.forEach((role) => {
              const roleNode: RoleNode = {
                id: `role-${role.roleId}`,
                type: "custom",
                data: {
                  type: "role",
                  roleName: role.roleName,
                  children: [],
                },
                position: { x: 0, y: 0 },
              };
              initialNodes.push(roleNode);
              nodeMap.set(roleNode.id, roleNode);
            });
          });
        });
      });

    setNodes(initialNodes);
  }, [allRoleGroupData, setNodes]);

  const calculateTreeLayout = useCallback((nodes: Node[]) => {
    const nodeWidth = 280;
    const baseSpacing = 100;
    const nodeHeight = 200;
    const rootY = 100;

    const parentChildMap = new Map<string, string[]>();
    const childParentMap = new Map<string, string>();
    const nodeDepths = new Map<string, number>();
    const subtreeWidths = new Map<string, number>();
    const positions = new Map<string, { x: number; y: number }>();

    nodes.forEach((node: Node) => {
      if (node.data.children && Array.isArray(node.data.children)) {
        parentChildMap.set(node.id, node.data.children);
        node.data.children.forEach((childId: string) => {
          childParentMap.set(childId, node.id);
        });
      }
    });

    const calculateDepth = (nodeId: string): number => {
      if (nodeDepths.has(nodeId)) return nodeDepths.get(nodeId)!;
      const parentId = childParentMap.get(nodeId);
      const depth: number = parentId ? calculateDepth(parentId) + 1 : 0;
      nodeDepths.set(nodeId, depth);
      return depth;
    };

    nodes.forEach((node: Node) => calculateDepth(node.id));

    const calculateSubtreeWidth = (nodeId: string): number => {
      if (subtreeWidths.has(nodeId)) return subtreeWidths.get(nodeId)!;
      const children = parentChildMap.get(nodeId) || [];
      const depth = nodeDepths.get(nodeId) || 0;
      const depthSpacing = baseSpacing * (1 + depth * 0.8);
      const levelSpacing = nodeWidth + depthSpacing * 0.5;

      if (children.length === 0) {
        subtreeWidths.set(nodeId, levelSpacing);
        return levelSpacing;
      }

      const childWidths = children.map((childId) =>
        calculateSubtreeWidth(childId)
      );
      const totalChildWidth = childWidths.reduce(
        (sum, width) => sum + width,
        0
      );
      const subtreeWidth = Math.max(levelSpacing, totalChildWidth);
      subtreeWidths.set(nodeId, subtreeWidth);
      return subtreeWidth;
    };

    nodes.forEach((node: Node) => calculateSubtreeWidth(node.id));

    const positionNode = (nodeId: string, centerX: number, y: number) => {
      positions.set(nodeId, { x: centerX, y });
      const children = parentChildMap.get(nodeId) || [];
      if (children.length === 0) return;

      const childWidths = children.map(
        (childId) => subtreeWidths.get(childId) || nodeWidth + baseSpacing
      );
      const totalChildWidth = childWidths.reduce(
        (sum, width) => sum + width,
        0
      );
      let currentX = centerX - totalChildWidth / 2;

      children.forEach((childId, index) => {
        const childWidth = childWidths[index];
        const childCenterX = currentX + childWidth / 2;
        positionNode(childId, childCenterX, y + nodeHeight);
        currentX += childWidth;
      });
    };

    const rootNodes = nodes.filter(
      (node: Node) => !childParentMap.has(node.id)
    );
    if (rootNodes.length === 0) return new Map();

    const rootWidths = rootNodes.map(
      (node) => subtreeWidths.get(node.id) || nodeWidth + baseSpacing
    );
    const totalRootWidth = rootWidths.reduce((sum, width) => sum + width, 0);
    let currentX = -totalRootWidth / 2;

    rootNodes.forEach((rootNode, index) => {
      const rootWidth = rootWidths[index];
      const rootCenterX = currentX + rootWidth / 2;
      positionNode(rootNode.id, rootCenterX, rootY);
      currentX += rootWidth;
    });

    return positions;
  }, []);

  const calculateCounts = useCallback((nodes: Node[]) => {
    let groupCount = 0;
    let menuCount = 0;
    let subMenuCount = 0;
    let roleCount = 0;
    const nodeChildCountMap = new Map<string, number>();

    const countChildren = (node: Node) => {
      let count = 0;
      if (node.data.type === "role") {
        roleCount++;
        return 0;
      } else if (node.data.type === "submenu") {
        subMenuCount++;
        count = node.data.children?.length || 0;
      } else if (node.data.type === "menu") {
        menuCount++;
        count = node.data.children?.length || 0;
      } else if (node.data.type === "group") {
        groupCount++;
        count = node.data.children?.length || 0;
      }

      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach((childId) => {
          const childNode = nodes.find((n) => n.id === childId);
          if (childNode) {
            count += countChildren(childNode);
          }
        });
      }
      nodeChildCountMap.set(node.id, count);
      return count;
    };

    nodes.forEach((node) => {
      if (
        !nodes.some((n) => n.data.children && n.data.children.includes(node.id))
      ) {
        countChildren(node);
      }
    });

    setTotalGroups(groupCount);
    setTotalMenus(menuCount);
    setTotalSubMenus(subMenuCount);
    setTotalRoles(roleCount);
    return nodeChildCountMap;
  }, []);

  const rebuildEdges = useCallback(() => {
    const positions = calculateTreeLayout(nodes);
    const nodesWithPositions = nodes.map((node) => ({
      ...node,
      position: positions.get(node.id) || node.position,
    }));

    if (JSON.stringify(nodesWithPositions) !== JSON.stringify(nodes)) {
      setNodes(nodesWithPositions);
    }

    const newEdges = [];
    nodesWithPositions.forEach((node) => {
      if (node.data.children && Array.isArray(node.data.children)) {
        node.data.children.forEach((childId) => {
          const childNode = nodesWithPositions.find((n) => n.id === childId);
          if (childNode) {
            const edgeId = `e${node.id}-${childId}`;
            if (!newEdges.find((e) => e.id === edgeId)) {
              const edge = {
                id: edgeId,
                source: node.id,
                target: childId,
                sourceHandle: "source",
                targetHandle: "target",
                type: "smoothstep",
                markerEnd: {
                  type: MarkerType.Arrow,
                  color: "#7859ED",
                  width: 14,
                  height: 14,
                  strokeWidth: 1,
                },
                style: { strokeWidth: 2, stroke: "#7859ED" },
              };
              newEdges.push(edge);
            }
          }
        });
      }
    });
    setEdges(newEdges);
  }, [nodes, calculateTreeLayout, setNodes]);

  useEffect(() => {
    if (nodes.length > 0) {
      rebuildEdges();
    }
  }, [nodes, rebuildEdges]);

  useEffect(() => {
    if (nodes.length > 0) {
      const positions = calculateTreeLayout(nodes);
      const nodesWithPositions = nodes.map((node) => ({
        ...node,
        position: positions.get(node.id) || node.position,
      }));

      const positionsChanged = nodesWithPositions.some(
        (node, index) =>
          node.position.x !== nodes[index].position.x ||
          node.position.y !== nodes[index].position.y
      );

      if (positionsChanged) {
        setNodes(nodesWithPositions);
      }
    }
  }, [nodes, calculateTreeLayout, setNodes]);

  useEffect(() => {
    if (nodes.length > 0) {
      const nodeChildCountMap = calculateCounts(nodes);
      setNodes((currentNodes) =>
        currentNodes.map((node) => ({
          ...node,
          data: {
            ...node.data,
            childCount: nodeChildCountMap.get(node.id) || 0,
          },
        }))
      );
    }
  }, [nodes.length, calculateCounts, setNodes]);

  const handleViewDetails = (nodeData: any) => {
    const parentNode = nodes.find((n: Node) => n.id === nodeData.parentId);
    const childNames = nodeData.children
      ? nodeData.children.map((childId: string) => {
          const childNode = nodes.find((n: Node) => n.id === childId);
          return (
            childNode?.data?.groupName ||
            childNode?.data?.menuName ||
            childNode?.data?.subMenuName ||
            childNode?.data?.roleName ||
            "Unknown"
          );
        })
      : [];
    const enrichedNodeData = {
      ...nodeData,
      parentName:
        parentNode?.data?.groupName ||
        parentNode?.data?.menuName ||
        parentNode?.data?.subMenuName ||
        "None",
      childNames,
    };
    console.log("enrichedNodeData", enrichedNodeData);
    setSelectedNode(enrichedNodeData);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedNode(null);
  };

  const closeFilters = () => {
    setIsFilterDrawerOpen(false);
  };

  return (
    <div className={styles.canvasWrapper}>
      <header className={styles.header}>
        <div className={styles.headerTitleContainer}>
          <img src={LineEdge} alt="chart icon" />
          <div className={styles.headerText}>
            <h1 className={styles.headerTitle}>User Roles</h1>
            <p className={styles.headerSubtitle}>
              Total: {totalGroups} Group{totalGroups !== 1 ? "s" : ""} |
              {totalMenus} Menu{totalMenus !== 1 ? "s" : ""} |{totalSubMenus}{" "}
              Sub-Menu{totalSubMenus !== 1 ? "s" : ""} |{totalRoles} Role
              {totalRoles !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.searchFilterContainer}>
            <SearchBar
              placeholder="Search"
              onChange={() => {}}
              searchValue=""
            />
            <button
              className={styles.filterBtn}
              onClick={() => setIsFilterDrawerOpen(true)}
            >
              <img src={Filter} alt="Filter Icon" />
            </button>
          </div>
          <div className={styles.headerActionsRight}>
            <SelectInput
              placeholder="Select Group"
              options={[
                { value: "all", label: "All Groups" },
                { value: "active", label: "Active Groups" },
                { value: "inactive", label: "Inactive Groups" },
              ]}
              onChange={() => {}}
              value={""}
            />
            <Button variant="secondary" className={styles.downloadFileBtn}>
              Download <img src={Download} />
            </Button>
            <Button variant="primary" className={styles.downloadFileBtn} onClick={()=>{navigate(ROUTES.CREATE_ROLEGROUP)}}>
              Add New <img src={AddCircular} height={28}  />
            </Button>
            {/* <PopoverMenu
              trigger={
                <Button variant="primary" className={styles.addNewNodeBtn}>
                  Add New <img src={AddCircular} height={28}  />
                </Button>
              }
              activeOption={""}
              position="left"
              border={true}
              coloredBg={true}
              key={"add-new-popover"}
              className={styles.popoverMenuContent}
            >
              <Link
                to={ROUTES.CREATE_ROLEGROUP}
                className={styles.addNodeLink}
              >
                Create New Role Groups
              </Link>
            </PopoverMenu> */}
          </div>
        </div>
      </header>
      <div className={styles.canvasContainer}>
        <ReactFlowProvider>
          <ReactFlow
            nodes={nodes.map((node) => ({
              ...node,
              data: {
                ...node.data,
                id: node.id,
                onViewDetails: handleViewDetails,
              },
            }))}
            edges={edges}
            maxZoom={0.7}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={{ custom: RoleNode }}
            fitView
            defaultEdgeOptions={{
              type: "smoothstep",
              markerEnd: {
                type: MarkerType.Arrow,
                color: "#7859ED",
                width: 14,
                height: 14,
                strokeWidth: 1,
              },
              style: { strokeWidth: 2, stroke: "#7859ED" },
            }}
            onNodeClick={handlePopoverMenuClose}
            onPaneClick={handlePopoverMenuClose}
          >
            <Controls />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
      <DetailsDrawer
        isOpen={isDrawerOpen}
        onClose={closeDrawer}
        nodeData={selectedNode}
      />
      <FiltersDrawer isOpen={isFilterDrawerOpen} onClose={closeFilters} />
     
    </div>
  );
};

export default RoleSetup;
