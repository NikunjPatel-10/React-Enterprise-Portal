import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    ReactFlow,
    Node,
    Edge,
    addEdge,
    Connection,
    useNodesState,
    useEdgesState,
    Controls,
    Background,
    Handle,
    Position,
    MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// ========== TYPES ==========
type NodeType = 'trigger' | 'action' | 'decision' | 'notification' | 'form';

interface NodeOption {
    id: string;
    label: string;
    icon: string;
    type: NodeType;
    hasForm?: boolean;
    hasPlusIcons?: boolean;
    hasThreeDots?: boolean;
}

interface NodeData {
    label: string;
    type: NodeType;
    description?: string;
    options?: NodeOption[];
    hasPlusIcons: boolean;
    hasThreeDots: boolean;
}

interface FlowNode extends Node {
    data: NodeData;
}

interface FormValues {
    name: string;
    description: string;
}

// ========== DATA ==========
const NODE_OPTIONS: Record<NodeType, NodeOption[]> = {
    trigger: [
        {
            id: 'customer-trigger',
            label: 'Customer Action',
            icon: '👤',
            type: 'trigger',
            hasPlusIcons: true,
            hasThreeDots: false
        }
    ],
    action: [
        {
            id: 'draft-submit',
            label: 'Draft Submit',
            icon: '📝',
            type: 'action',
            hasPlusIcons: true,
            hasThreeDots: true
        },
        {
            id: 'send-approval',
            label: 'Send for Approval',
            icon: '✅',
            type: 'action',
            hasPlusIcons: true,
            hasThreeDots: false
        }
    ],
    decision: [
        {
            id: 'approve',
            label: 'Approve',
            icon: '✓',
            type: 'decision',
            hasPlusIcons: true,
            hasThreeDots: false
        },
        {
            id: 'reject',
            label: 'Reject',
            icon: '❌',
            type: 'decision',
            hasPlusIcons: true,
            hasThreeDots: true
        }
    ],
    notification: [
        {
            id: 'notify',
            label: 'Notify',
            icon: '🔔',
            type: 'notification',
            hasPlusIcons: false,
            hasThreeDots: false
        }
    ],
    form: [
        {
            id: 'custom-form',
            label: 'Custom Form',
            icon: '📋',
            type: 'form',
            hasForm: true,
            hasPlusIcons: true,
            hasThreeDots: false
        }
    ]
};

// ========== COMPONENTS ==========
const CustomNode: React.FC<{
    id: string;
    data: NodeData;
    selected: boolean;
    onAddNode: (sourceNodeId: string, option: NodeOption, formValues?: FormValues) => void;
}> = ({ id, data, selected, onAddNode }) => {
    const [showOptions, setShowOptions] = useState(false);
    const [showAddButtons, setShowAddButtons] = useState(false);
    const [showThreeDotsMenu, setShowThreeDotsMenu] = useState(false);
    const nodeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (nodeRef.current && !nodeRef.current.contains(event.target as Node)) {
                setShowOptions(false);
                setShowThreeDotsMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div 
            ref={nodeRef}
            className={`custom-node ${selected ? 'selected' : ''}`}
            onMouseEnter={() => setShowAddButtons(true)}
            onMouseLeave={() => setShowAddButtons(false)}
            style={{
                background: '#fff',
                border: '2px solid #ddd',
                borderRadius: '8px',
                padding: '12px 16px',
                minWidth: '120px',
                textAlign: 'center',
                position: 'relative',
                boxShadow: selected ? '0 0 0 2px #3b82f6' : '0 2px 8px rgba(0,0,0,0.1)',
                fontSize: '14px',
                fontWeight: '500',
            }}
            // onClick={(e) => {
            //     e.stopPropagation();
            //     setShowOptions(true);
            // }}
        >
            <Handle type="target" position={Position.Left} />
            <Handle type="source" position={Position.Right} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ marginRight: '8px' }}>{data.label}</span>
                {data.hasThreeDots && (
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowThreeDotsMenu(!showThreeDotsMenu);
                            setShowOptions(false);
                        }}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '0',
                            marginLeft: '4px',
                            fontSize: '16px'
                        }}
                    >
                        ⋯
                    </button>
                )}
            </div>

            {data.hasPlusIcons && showAddButtons && (
                <>
                    <AddButton 
                        position="top" 
                        nodeId={id} 
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowOptions(true);
                        }} 
                    />
                    <AddButton 
                        position="right" 
                        nodeId={id}
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowOptions(true);
                        }} 
                    />
                    <AddButton 
                        position="bottom" 
                        nodeId={id}
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowOptions(true);
                        }} 
                    />
                </>
            )}

            {showOptions && (
                <OptionsPopup 
                    nodeId={id}
                    options={data.options || []}
                    onClose={() => setShowOptions(false)}
                    onAddNode={onAddNode}
                />
            )}

            {showThreeDotsMenu && (
                <ThreeDotsMenu 
                    nodeId={id}
                    onClose={() => setShowThreeDotsMenu(false)}
                />
            )}
        </div>
    );
};

const AddButton: React.FC<{
    position: 'top' | 'right' | 'bottom';
    nodeId: string;
    onClick: (e: React.MouseEvent) => void;
}> = ({ position, nodeId, onClick }) => {
    const getPositionStyles = () => {
        const baseStyles = {
            position: 'absolute' as const,
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: '#3b82f6',
            color: 'white',
            border: '2px solid white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            zIndex: 10,
        };

        switch (position) {
            case 'top':
                return { 
                    ...baseStyles, 
                    top: '-24px',
                    left: '50%', 
                    transform: 'translateX(-50%)' 
                };
            case 'right':
                return { 
                    ...baseStyles, 
                    right: '-24px',
                    top: '50%', 
                    transform: 'translateY(-50%)' 
                };
            case 'bottom':
                return { 
                    ...baseStyles, 
                    bottom: '-24px',
                    left: '50%', 
                    transform: 'translateX(-50%)' 
                };
            default:
                return baseStyles;
        }
    };

    return (
        <div style={getPositionStyles()} onClick={onClick}>
            +
        </div>
    );
};

const OptionsPopup: React.FC<{
    nodeId: string;
    options: NodeOption[];
    onClose: () => void;
    onAddNode: (sourceNodeId: string, option: NodeOption, formValues?: FormValues) => void;
}> = ({ nodeId, options, onClose, onAddNode }) => {
    const popupRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div 
            ref={popupRef}
            style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '8px',
                minWidth: '200px',
                zIndex: 1000,
            }}
            onClick={(e) => e.stopPropagation()}
        >
            <div style={{ marginBottom: '8px', fontWeight: 'bold', fontSize: '12px', color: '#666' }}>
                Add Node
            </div>
            {options.map((option) => (
                <NodeOptionItem 
                    key={option.id}
                    option={option}
                    nodeId={nodeId}
                    onClose={onClose}
                    onAddNode={onAddNode}
                />
            ))}
        </div>
    );
};

const NodeOptionItem: React.FC<{
    option: NodeOption;
    nodeId: string;
    onClose: () => void;
    onAddNode: (sourceNodeId: string, option: NodeOption, formValues?: FormValues) => void;
}> = ({ option, nodeId, onClose, onAddNode }) => {
    const [showForm, setShowForm] = useState(false);
    const [formValues, setFormValues] = useState<FormValues>({
        name: option.label,
        description: ''
    });

    const handleAddNode = () => {
        onAddNode(nodeId, option, option.hasForm ? formValues : undefined);
        onClose();
    };

    if (showForm) {
        return (
            <div style={{ padding: '8px', border: '1px solid #eee', borderRadius: '4px', marginBottom: '8px' }}>
                <div style={{ marginBottom: '8px' }}>
                    <input
                        type="text"
                        value={formValues.name}
                        onChange={(e) => setFormValues({...formValues, name: e.target.value})}
                        placeholder="Node name"
                        style={{ width: '100%', padding: '4px' }}
                    />
                </div>
                <div style={{ marginBottom: '8px' }}>
                    <textarea
                        value={formValues.description}
                        onChange={(e) => setFormValues({...formValues, description: e.target.value})}
                        placeholder="Description"
                        rows={2}
                        style={{ width: '100%', padding: '4px' }}
                    />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '4px' }}>
                    <button 
                        onClick={() => setShowForm(false)} 
                        style={{ 
                            padding: '4px 8px',
                            background: '#f3f4f6',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleAddNode} 
                        style={{ 
                            padding: '4px 8px', 
                            background: '#3b82f6', 
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Add
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            style={{
                padding: '8px 12px',
                cursor: 'pointer',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '14px',
                transition: 'background-color 0.2s',
            }}
            onMouseEnter={(e) => {
                (e.target as HTMLElement).style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
                (e.target as HTMLElement).style.backgroundColor = 'transparent';
            }}
            onClick={() => {
                if (option.hasForm) {
                    setShowForm(true);
                } else {
                    handleAddNode();
                }
            }}
        >
            <span>{option.icon}</span>
            <span>{option.label}</span>
        </div>
    );
};

const ThreeDotsMenu: React.FC<{
    nodeId: string;
    onClose: () => void;
}> = ({ nodeId, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div 
            ref={menuRef}
            style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'white',
                border: '1px solid #ddd',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                padding: '8px',
                minWidth: '150px',
                zIndex: 1000,
            }}
            onClick={(e) => e.stopPropagation()}
        >
            <div style={{ padding: '8px 12px', cursor: 'pointer' }}>Edit</div>
            <div style={{ padding: '8px 12px', cursor: 'pointer' }}>Delete</div>
            <div style={{ padding: '8px 12px', cursor: 'pointer' }}>Settings</div>
        </div>
    );
};

// ========== MAIN COMPONENT ==========
const FlowCreator: React.FC = () => {
    const [nodes, setNodes, onNodesChange] = useNodesState<FlowNode>([
        {
            id: '1',
            type: 'custom',
            position: { x: 100, y: 100 },
            data: { 
                label: 'Customer', 
                type: 'trigger',
                hasPlusIcons: true,
                hasThreeDots: false,
                options: [
                    ...NODE_OPTIONS.action,
                    ...NODE_OPTIONS.decision,
                    ...NODE_OPTIONS.notification,
                    ...NODE_OPTIONS.form
                ]
            },
        },
    ]);
    
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);
    const [edgeType, setEdgeType] = useState<'arrow' | 'line'>('arrow');
    const nodeIdCounter = useRef(2);

    const handleAddNode = useCallback((sourceNodeId: string, option: NodeOption, formValues?: FormValues) => {
        const sourceNode = nodes.find(n => n.id === sourceNodeId);
        if (!sourceNode) return;

        const newNodeId = String(nodeIdCounter.current++);
        
        const connectedNodes = edges
            .filter(edge => edge.source === sourceNodeId)
            .map(edge => nodes.find(node => node.id === edge.target))
            .filter(Boolean) as FlowNode[];
        
        let newX = sourceNode.position.x + 200;
        let newY = sourceNode.position.y;
        
        if (connectedNodes.length > 0) {
            // Alternate between above and below the source node
            const lastNode = connectedNodes[connectedNodes.length - 1];
            const offset = 100;
            
            // If last node was below, place this one above, and vice versa
            if (lastNode.position.y > sourceNode.position.y) {
                newY = sourceNode.position.y - offset;
            } else {
                newY = sourceNode.position.y + offset;
            }
            
            // If we have multiple nodes, we might need to adjust the position
            // to avoid overlapping with other nodes at the same level
            const nodesAtSameLevel = connectedNodes.filter(node => 
                Math.abs(node.position.y - newY) < 50
            );
            
            if (nodesAtSameLevel.length > 0) {
                // Find the rightmost node at this level
                const rightmostNode = nodesAtSameLevel.reduce((prev, current) => 
                    (prev.position.x > current.position.x) ? prev : current
                );
                newX = rightmostNode.position.x + 200;
            }
        } else {
            // For the first connected node, place it below
            newY = sourceNode.position.y + 100;
        }

        const getOptionsForType = (type: NodeType): NodeOption[] => {
            switch (type) {
                case 'action':
                    return [...NODE_OPTIONS.decision, ...NODE_OPTIONS.notification];
                case 'decision':
                    return [...NODE_OPTIONS.action, ...NODE_OPTIONS.notification];
                case 'notification':
                    return [];
                case 'form':
                    return [...NODE_OPTIONS.action];
                default:
                    return [];
            }
        };

        const newNode: FlowNode = {
            id: newNodeId,
            type: 'custom',
            position: { x: newX, y: newY },
            data: { 
                label: formValues?.name || option.label,
                type: option.type,
                description: formValues?.description,
                hasPlusIcons: option.hasPlusIcons ?? true,
                hasThreeDots: option.hasThreeDots ?? false,
                options: getOptionsForType(option.type)
            },
        };

        const newEdge: Edge = {
            id: `${sourceNodeId}-${newNodeId}`,
            source: sourceNodeId,
            target: newNodeId,
            type: 'smoothstep',
            markerEnd: edgeType === 'arrow' ? { type: MarkerType.ArrowClosed } : undefined,
            style: {
                strokeWidth: 1,
                stroke: '#000',
            },
        };

        setNodes((nds) => [...nds, newNode]);
        setEdges((eds) => [...eds, newEdge]);
    }, [nodes, edges, setNodes, setEdges, edgeType]);

    const nodeTypes = {
        custom: (props: any) => <CustomNode {...props} onAddNode={handleAddNode} />,
    };

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge({
            ...params,
            type: 'smoothstep',
            markerEnd: edgeType === 'arrow' ? { type: MarkerType.ArrowClosed } : undefined,
            style: {
                strokeWidth: 2,
                stroke: '#3b82f6',
            },
        }, eds)),
        [edgeType]
    );

    const toggleEdgeType = useCallback(() => {
        const newEdgeType = edgeType === 'arrow' ? 'line' : 'arrow';
        setEdgeType(newEdgeType);
        
        setEdges((eds) =>
            eds.map((edge) => ({
                ...edge,
                markerEnd: newEdgeType === 'arrow' ? { type: MarkerType.ArrowClosed } : undefined,
            }))
        );
    }, [edgeType, setEdges]);

    return (
        <div style={{ display: 'flex', height: '100vh',  }}>
            {/* Sidebar */}
            <div style={{
                width: '250px',
                background: '#f8f9fa',
                borderRight: '1px solid #e5e7eb',
                padding: '20px',
                overflowY: 'auto'
            }}>
                {/* Actions/Form Section */}
                <div style={{ marginBottom: '24px' }}>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Actions</h3>
                    
                    {/* Flow Configuration Form */}
                    <div style={{
                        background: '#fff',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        padding: '16px',
                        marginBottom: '16px'
                    }}>
                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ 
                                display: 'block', 
                                fontSize: '12px', 
                                fontWeight: '600', 
                                color: '#374151',
                                marginBottom: '4px'
                            }}>
                                Resource
                            </label>
                            <div style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between',
                                padding: '8px',
                                background: '#f9fafb',
                                border: '1px solid #e5e7eb',
                                borderRadius: '4px'
                            }}>
                                <span style={{ fontSize: '14px' }}>Customer</span>
                                <button style={{ 
                                    background: 'none', 
                                    border: 'none', 
                                    cursor: 'pointer',
                                    color: '#6b7280'
                                }}>
                                    ✏️
                                </button>
                            </div>
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ 
                                display: 'block', 
                                fontSize: '12px', 
                                fontWeight: '600', 
                                color: '#374151',
                                marginBottom: '4px'
                            }}>
                                Name for this Flow
                            </label>
                            <input
                                type="text"
                                placeholder="Enter here"
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '4px',
                                    fontSize: '14px',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ 
                                display: 'block', 
                                fontSize: '12px', 
                                fontWeight: '600', 
                                color: '#374151',
                                marginBottom: '4px'
                            }}>
                                Description
                            </label>
                            <textarea
                                placeholder="Enter note here"
                                rows={3}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '4px',
                                    fontSize: '14px',
                                    resize: 'vertical',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <div style={{ 
                            textAlign: 'right', 
                            fontSize: '12px', 
                            color: '#6b7280' 
                        }}>
                            0/750
                        </div>
                    </div>

                    {/* Search */}
                    <div style={{ marginBottom: '16px' }}>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="text"
                                placeholder="Search for Actions"
                                style={{
                                    width: '100%',
                                    padding: '8px 32px 8px 12px',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '4px',
                                    fontSize: '14px',
                                    boxSizing: 'border-box'
                                }}
                            />
                            <span style={{
                                position: 'absolute',
                                right: '12px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                color: '#6b7280'
                            }}>
                                🔍
                            </span>
                        </div>
                    </div>

                    {/* Standard Actions */}
                    <div style={{ marginBottom: '16px' }}>
                        <h4 style={{ 
                            margin: '0 0 8px 0', 
                            fontSize: '14px', 
                            fontWeight: '600'
                        }}>
                            Standard Actions
                        </h4>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {['Create', 'Edit', 'Delete', 'Activate', 'De-Activate'].map((action) => (
                                <button
                                    key={action}
                                    style={{
                                        padding: '6px 12px',
                                        background: '#fff',
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '4px',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}
                                >
                                    <span>▶</span>
                                    {action}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Other Actions */}
                    <div>
                        <h4 style={{ 
                            margin: '0 0 8px 0', 
                            fontSize: '14px', 
                            fontWeight: '600'
                        }}>
                            Other Actions
                        </h4>
                        <button
                            style={{
                                padding: '6px 12px',
                                background: '#fff',
                                border: '1px solid #e5e7eb',
                                borderRadius: '4px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px'
                            }}
                        >
                            <span>▶</span>
                            Send for Approval
                        </button>
                    </div>
                </div>

                {/* Node Types Section */}
                <div>
                    <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', fontWeight: '600' }}>Node Types</h3>
                    
                    {Object.entries(NODE_OPTIONS).map(([type, options]) => (
                        <div key={type} style={{ marginBottom: '24px' }}>
                            <h4 style={{ 
                                margin: '0 0 12px 0', 
                                fontSize: '14px', 
                                fontWeight: '600',
                                textTransform: 'capitalize'
                            }}>
                                {type}
                            </h4>
                            {options.map((option) => (
                                <div
                                    key={option.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '8px 12px',
                                        marginBottom: '4px',
                                        cursor: 'pointer',
                                        borderRadius: '4px',
                                        fontSize: '14px',
                                        transition: 'background-color 0.2s',
                                    }}
                                    onMouseEnter={(e) => {
                                        (e.target as HTMLElement).style.backgroundColor = '#f3f4f6';
                                    }}
                                    onMouseLeave={(e) => {
                                        (e.target as HTMLElement).style.backgroundColor = 'transparent';
                                    }}
                                >
                                    <span style={{ marginRight: '8px' }}>{option.icon}</span>
                                    <span>{option.label}</span>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Canvas */}
            <div style={{ flex: 1, position: 'relative' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    nodeTypes={nodeTypes}
                    fitView
                    style={{ background: '#fafafa' }}
                    defaultEdgeOptions={{
                        type: 'smoothstep',
                        markerEnd: edgeType === 'arrow' ? { type: MarkerType.ArrowClosed } : undefined,
                       
                    }}
                >
                    <Controls />
                    <Background variant="dots" gap={12} size={1} />
                    
                    {/* Custom control to toggle edge type */}
                    <div style={{
                        position: 'absolute',
                        right: '10px',
                        top: '10px',
                        zIndex: 5,
                    }}>
                        <button
                            onClick={toggleEdgeType}
                            style={{
                                padding: '8px 12px',
                                background: '#fff',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                fontSize: '14px',
                            }}
                        >
                            {edgeType === 'arrow' ? 'Show Lines' : 'Show Arrows'}
                        </button>
                    </div>
                </ReactFlow>
            </div>
        </div>
    );
};

export default FlowCreator;