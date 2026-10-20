import React from 'react';
import { Avatar, Tooltip } from 'antd';
import { User } from '../types/core';

type AvatarContainerProps = {
    users?: User[],
    style?: React.CSSProperties
};

const AvatarUsers: React.FC<AvatarContainerProps> = ({
    users,
    style
}) => (
     <Avatar.Group
     style={{...style}}
      max={{
        count: 2,
        style: { color: '#f56a00', backgroundColor: '#fde3cf' },
      }}
    >
      {users && users.map(user => (
        
        <Tooltip title={`${user.lastName} ${user.firstName}`} key={user.id}>
          <Avatar style={{ backgroundColor: '#90D1CA', borderColor: '#90D1CA' }} >
            {`${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`}
          </Avatar>
        </Tooltip>
      ))}
      
    </Avatar.Group>
);

export default AvatarUsers;