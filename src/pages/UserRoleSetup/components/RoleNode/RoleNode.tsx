
import { Handle, Position } from '@xyflow/react';
import styles from './RoleNode.module.css';
import { Hamburger } from '../../../../shared/utilities/assets/shared.assets';

interface RoleNodeProps {
  data: {
    type: 'group' | 'menu' | 'submenu' | 'role' | 'user';
    children?: string[];
    childCount?: number;
    groupName?: string;
    menuName?: string;
    subMenuName?: string;
    roleName?: string;
    groupCode?: string;
    onViewDetails?: (data: any) => void;
  username?: string;
  userId?: number
  };
  isConnectable: boolean;
}

const RoleNode = ({ data, isConnectable }: RoleNodeProps) => {
  const handleViewDetails = () => {
    if (data.onViewDetails) {
      data.onViewDetails(data);
    }
  };

console.log(data);

  const getNodeTitle = () => {
    switch (data.type) {
      case 'group':
        return data.groupName || 'Group';
      case 'menu':
        return data.menuName || 'Menu';
      case 'submenu':
        return data.subMenuName || 'Sub-Menu';
      case 'role':
        return data.roleName || 'Role';
        case 'user':
        return data?.username || 'User';
      default:
        return 'Unknown';
    }
  };

//   const getNodeCode = () => {
//     if (data.type === 'group') {
//       return data.groupCode || 'N/A';
//     }
//     return null;
//   };

  const getChildLabel = () => {
    switch (data.type) {
      case 'group':
        return 'Menus';
      case 'menu':
        return 'Sub-Menus';
      case 'submenu':
        return 'Roles';
      default:
        return 'Children';
    }
  };

  return (
    <div className={styles.roleNode}>
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        style={{ backgroundColor: '#7859ED' }}
      />
      {/* <div className={styles.nodeBadge}>{data.type.charAt(0).toUpperCase() + data.type.slice(1)}</div> */}
      <div className={styles.nodeDetailButton}>
        <button onClick={handleViewDetails}><img src={Hamburger}/></button>
      </div>
      <div className={styles.nodeMain}>
        <h2 className={styles.nodeTitle}>{getNodeTitle()}</h2>
      
        <div className={styles.nodeSubtitle}>
          {data.childCount || 0} {getChildLabel()}
          {data.childCount !== 1 ? 's' : ''}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        style={{ background: '#7859ED' }}
      />
    </div>
  );
};

export default RoleNode;