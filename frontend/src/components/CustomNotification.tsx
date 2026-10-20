import { notification } from "antd";

type NotificationType = 'success' | 'info' | 'warning' | 'error';

interface CustomNotificationProps {
  type: NotificationType;
  message: string;
  description?: string;
  duration?: number;
}

const useCustomNotification = () => {
  const [api, contextHolder] = notification.useNotification();

  const openNotification = ({
    type,
    message,
    description,
    duration = 3,
  }: CustomNotificationProps) => {
    api[type]({
      message,
      description,
      duration,
    });
  };

  return { openNotification, contextHolder };
};

export default useCustomNotification;