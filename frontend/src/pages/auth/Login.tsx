import { useState, type CSSProperties } from "react";
import { Alert, Button, Checkbox,
  ConfigProvider,
  Form,
  Grid,
  Input,
  Typography,
  message,
  type ThemeConfig,
} from "antd";
import {
  LockOutlined,
  MailOutlined,
} from "@ant-design/icons";
import { useAppDispatch } from "../../hooks/reduxHooks";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { notificationController } from '../../controllers/notificationController';
import { doLogin } from "../../store/slices/authSlice";

const { Title, Text, Link } = Typography;
const { useBreakpoint } = Grid;

interface LoginFormValues {
  email: string;
  password: string;
  remember: boolean;
}


const theme: ThemeConfig = {
  token: {
    colorPrimary: "#1f5f5b",
    borderRadius: 8,
    fontSize: 15,
  },
};

export default function LoginPage() {
  const [loading, setLoading] = useState<boolean>(false);
  const [messageApi, contextHolder] = message.useMessage();
  const screens = useBreakpoint();
  const isDesktop = Boolean(screens.md);

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { t } = useTranslation();
    
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState<"success" | "error">("success");
    const [alertTitle, setAlertTitle] = useState("");
    

     const handleSubmit = (values: { email: string; password: string }) => {
       // e.preventDefault();
       if (values.email && values.password) {
         // Handle form submission
         console.log("Form submitted successfully!");
   
       } else {
         console.log("Form validation failed.");
       }
   
       // const values = {
       //   email: username,
       //   password: password,
       // };
   
       dispatch(doLogin(values))
         .unwrap()
         .then(() => navigate('/'))
         .catch((err: { message: any; }) => {
           notificationController.error({ message: err.message });
           setAlertMessage(err.message);
           setAlertType('error');
           setAlertTitle('Login Failed');
           setLoading(false);
         });
     };

  return (
    <ConfigProvider theme={theme}>
      {contextHolder}
      <div style={styles.page}>
        {isDesktop && (
          <aside style={styles.aside}>
            <Text style={styles.brand}>Data Repository</Text>
            <div>
              <Title level={2} style={styles.asideTitle}>
                Pick up where you left off.
              </Title>
              <Text style={styles.asideText}>
                Your projects, teammates and recent activity are waiting for you
                inside.
              </Text>
            </div>
            <Text style={styles.asideFooter}>
              © {new Date().getFullYear()} Data Repository
            </Text>
          </aside>
        )}

        <main style={styles.main}>
          <div style={styles.formWrap}>
            <Title level={2} style={{ marginBottom: 4 }}>
              Sign in
            </Title>
            <Text type="secondary">
              Enter your details to access your account.
            </Text>

                {alertMessage && (
                  <Alert
                    message={alertTitle}
                    description={alertMessage}
                    type={alertType}
                    showIcon
                    style={{ marginBottom: '20px' }}
                  />)}

            <Form<LoginFormValues>
              name="login"
              layout="vertical"
              size="large"
              requiredMark={false}
              initialValues={{ remember: true }}
              onFinish={handleSubmit}
              style={{ marginTop: 28 }}
            >
              <Form.Item<LoginFormValues>
                label="Email"
                name="email"
                rules={[
                  { required: true, message: "Enter your email address" },
                  { type: "email", message: "Enter a valid email address" },
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="you@company.com"
                  autoComplete="email"
                />
              </Form.Item>

              <Form.Item<LoginFormValues>
                label="Password"
                name="password"
                rules={[
                  { required: true, message: "Enter your password" },
                  { min: 8, message: "Password must be at least 8 characters" },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Your password"
                  autoComplete="current-password"
                />
              </Form.Item>

              <Form.Item>
                <div style={styles.row}>
                  <Form.Item<LoginFormValues>
                    name="remember"
                    valuePropName="checked"
                    noStyle
                  >
                    <Checkbox>Keep me signed in</Checkbox>
                  </Form.Item>
                  <Link href="/forgot-password">Forgot password?</Link>
                </div>
              </Form.Item>

              <Form.Item style={{ marginBottom: 8 }}>
                <Button type="primary" htmlType="submit" loading={loading} block>
                  Sign in
                </Button>
              </Form.Item>
            </Form>

        

            
          </div>
        </main>
      </div>
    </ConfigProvider>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    background: "#fff",
  },
  aside: {
    flex: "0 0 42%",
    maxWidth: 560,
    background: "#173f3c",
    color: "#e8f1ef",
    padding: 48,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    margin:'10px 0',
  },
  brand: {
    color: "#e8f1ef",
    fontSize: 20,
    fontWeight: 600,
    letterSpacing: 0.2,
  },
  asideTitle: {
    color: "#ffffff",
    fontSize: 36,
    lineHeight: 1.2,
    marginBottom: 12,
  },
  asideText: {
    color: "#b9d0cc",
    fontSize: 16,
    lineHeight: 1.6,
    display: "block",
    maxWidth: 380,
  },
  asideFooter: {
    color: "#8fb0aa",
    fontSize: 13,
  },
  main: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  formWrap: {
    width: "100%",
    maxWidth: 400,
  },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  social: {
    display: "flex",
    gap: 12,
  },
  signup: {
    display: "block",
    textAlign: "center",
    marginTop: 28,
  },
} satisfies Record<string, CSSProperties>;