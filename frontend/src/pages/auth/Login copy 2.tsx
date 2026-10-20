import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, Spin, Alert } from "antd";
import { UserOutlined, LockOutlined, LoadingOutlined } from "@ant-design/icons";
import { useAppDispatch } from "../../hooks/reduxHooks";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { doLogin } from "../../store/slices/authSlice";
import { notificationController } from '../../controllers/notificationController';
import AuthContainer from "../../common/AuthContainter";

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();
  
  const [loading, setLoading] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error">("success");
  const [alertTitle, setAlertTitle] = useState("");
  

  const handleLogin = (provider: string) => {
    window.location.href = `http://localhost:5080/login/${provider}`; // Replace with your Flask backend URL
  };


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

  <AuthContainer content={
         <Card
          style={{
            width: "100%",
            maxWidth: 350,
            borderRadius: 16,
            boxShadow: "0 2px 16px rgba(18,153,144,0.08)",
            border: "none",
            background: "#fff",
          }}
        >
          <Title level={3} style={{ textAlign: "center", marginBottom: 8, color: "#129990" }}>
            {t("Sign In")}
          </Title>
          <Text type="secondary" style={{ display: "block", textAlign: "center", marginBottom: 24 }}>
            {t("Enter your credentials to continue")}
          </Text>
          {alertMessage && (
            <Alert
              message={alertTitle}
              description={alertMessage}
              type={alertType}
              showIcon
              style={{ marginBottom: '20px' }}
            />)}
          <Form layout="vertical" autoComplete="off" onFinish={handleSubmit}>
            <Form.Item
              label={t("Username")}
              name="email"
              rules={[{ required: true, message: t("Please input your username!") }]}
            >
              <Input
                prefix={<UserOutlined style={{ color: "#129990" }} />}
                placeholder={t("Username")}
                size="large"
              />
            </Form.Item>
            <Form.Item
              label={t("Password")}
              name="password"
              rules={[{ required: true, message: t("Please input your password!") }]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: "#129990" }} />}
                placeholder={t("Password")}
                size="large"
              />
            </Form.Item>
             <div style={{ marginTop: 5 }}>
                <a href="/forgot-password" style={{ color: "#129990" }}>
                 {t("Forgot password?")}
                </a>
              </div>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                disabled={loading}
                block
                size="large"
                style={{
                  background: "linear-gradient(90deg, #129990 60%, #0e7c6b 100%)",
                  border: "none",
                  fontWeight: 600,
                  letterSpacing: 1,
                }}
              >
                {t("Log In")} {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}
              </Button>
            </Form.Item>
          
              <div style={{ textAlign: "center", marginBottom: 12 }}> {t("Don't have an account?")} <a href="/register" style={{ color: "#129990" }}>{t("Sign Up")}</a>
              
              </div>
          </Form>
        </Card>}/>


)};

export default LoginPage;