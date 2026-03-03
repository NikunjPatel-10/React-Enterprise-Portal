export const departmentloadTree = (data: any) => {
  try {
    // Validate backend response
    if (!data || !data.rdata || !data.rdata.departmentList || !data.rdata.designationList) {
      throw new Error('Invalid backend response');
    }

    const { departmentList, designationList } = data.rdata;

    // Helper function to parse time (e.g., "09:30:00" to { hour: 9, minute: 30, meridiem: "AM" })
    const parseTime = (timeStr) => {

     if(timeStr !== null) {
       const [hour, minute] = timeStr.split(':').map(Number);
       const meridiem = hour < 12 ? 'AM' : 'PM';
       const adjustedHour = hour % 12 || 12;
       return { hour: adjustedHour, minute, meridiem };
     }
    };

    // Map departments to nodes
    const departmentNodes = departmentList.map((dept: any, index: number) => ({
      id: dept.id,
      type: 'custom',
      position: { x: 0, y: dept.parentDepartmentId ? 410 : 100 },
      data: {
        departmentTitle: dept.title,
        departmentCode: dept.departmentCode,
        parentId: dept.parentDepartmentId || '',
        rolesAndResponsibilities: dept.rolesResponsibilities,
        contactDetails: {
          contactPersonName: dept.contactPersonName,
          emailAddress: dept.contactEmail,
          contactNumber: { countryCode: '+91', number: dept.contactPhone },
        },
        workingTime: {
          from: parseTime(dept.workingFromTime),
          to: parseTime(dept.workingToTime),
          totalHours: dept.workingHours,
        },
        type: 'department',
        children: [], // Populated later
      },
    }));

    // Map designations to nodes
    const designationNodes = designationList.map((desg: any, index: number) => ({
      id: desg.id,
      type: 'custom',
      position: { x: 0, y: desg.parentDesignationId ? 410 : 100 },
      data: {
        designationName: desg.name,
        designationCode: desg.designationCode,
        parentId: desg.parentDepartmentId || '', // Only for top-level designations
        parentDesignationId: desg.parentDesignationId || '', // For sub-designations
        workingTime: {
          from: parseTime(desg.workingFromTime),
          to: parseTime(desg.workingToTime),
          totalHours: desg.workingHours,
        },
        type: 'designation',
        children: [],
        reportingTo:desg.reportingId,
      },
    }));

    // Combine all nodes
    const nodes = [...departmentNodes, ...designationNodes];

    // Build children arrays
    nodes.forEach((node) => {
      const children = nodes
        .filter((n) => {
          if (node.data.type === 'designation') {
            return n.data.parentDesignationId === node.id; // Only link to parent designation for designations
          } else if (node.data.type === 'department') {
            return n.data.parentId === node.id && !n.data.parentDesignationId; // Only link to parent department for top-level designations
          }
          return false;
        })
        .map((n) => n.id);
      node.data.children = children;
    });

    // Generate edges
    const edges = nodes
      .filter((node) => node.data.parentDesignationId || (node.data.parentId && !node.data.parentDesignationId))
      .map((node) => {
        let source = '';
        if (node.data.type === 'designation' && node.data.parentDesignationId) {
          source = node.data.parentDesignationId; // Connect sub-designation to parent designation
        } else if (node.data.type === 'designation' && node.data.parentId) {
          source = node.data.parentId; // Connect top-level designation to parent department
        }

        return {
          id: `e${source}-${node.id}`,
          source,
          target: node.id,
          sourceHandle: 'source',
          targetHandle: 'target',
          type: 'smoothstep',
          markerEnd: {
            type: 'arrowClosed',
            color: '#7859ED',
            width: 14,
            height: 14,
            strokeWidth: 1,
          },
          style: { strokeWidth: 2, stroke: '#7859ED' },
        };
      });

    // console.log("nodes", nodes);
    // console.log("edges", edges);
    return { nodes, edges };
  } catch (error) {
    console.error('Failed to process backend response:', error);
    return { nodes: [], edges: [] };
  }
};

export const saveTree = (tree: { nodes: any[]; edges: any[] }) => {
  try {
    localStorage.setItem("orgTree", JSON.stringify(tree));
  } catch (error) {
    console.error("Failed to save orgTree:", error);
  }
};
