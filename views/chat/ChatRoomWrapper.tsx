
import React, { useEffect, useState } from 'react';
import * as RouterDOM from 'react-router-dom';
import { getAppSession } from '../../services/mockData';
import { AppUser, AppUserRole } from '../../types';
import AdminChatRoom from './AdminChatRoom';
import FirmChatRoom from './FirmChatRoom';
import StudentChatRoom from './StudentChatRoom';

const { useParams, useNavigate } = RouterDOM;

const ChatRoomWrapper: React.FC = () => {
  const { appId } = useParams();
  const navigate = useNavigate();
  const [me, setMe] = useState<AppUser | null>(null);

  useEffect(() => {
    if (appId) {
      const session = getAppSession(appId);
      if (!session) {
        navigate(`/app/${appId}/login`);
        return;
      }
      setMe(session);
    }
  }, [appId]);

  if (!me) return null;

  if (me.role === AppUserRole.ADMIN) return <AdminChatRoom me={me} />;
  if (me.role === AppUserRole.FIRM) return <FirmChatRoom me={me} />;
  return <StudentChatRoom me={me} />;
};

export default ChatRoomWrapper;
