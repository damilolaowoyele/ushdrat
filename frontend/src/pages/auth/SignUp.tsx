import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, Alert } from "antd";
import { UserOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { Link, useNavigate } from "react-router-dom";
import AuthContainer from "../../common/AuthContainter";
import { doSignUp } from "../../store/slices/authSlice";
import { useAppDispatch } from '../../hooks/reduxHooks';
import { notificationController } from '../../controllers/notificationController';
import { useTranslation } from "react-i18next";

const { Title, Text } = Typography;

const RegisterPage: React.FC = () => {
  const [loading, setLoading] = React.useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
    const [alertMessage, setAlertMessage] = useState("");
    const [alertType, setAlertType] = useState<"success" | "error">("success");
    const [alertTitle, setAlertTitle] = useState("");
    const [showForm, setShowForm] = useState(true);
    const { t } = useTranslation();



    const handleSubmit = (values: { firstName: string; lastName: string; email: string; password: string; confirmPassword: string; organisation: string }) => {
  
  
      setLoading(true);
      dispatch(doSignUp(values))
        .unwrap()
        .then(() => {
          notificationController.success({
            message: ('auth.signUpSuccessMessage'),
            description: ('auth.signUpSuccessDescription'),
          });
          // navigate('/login')
          setLoading(false);
          setAlertMessage(t('Your account has been created successfully!, please login to continue'));
          setAlertType("success");
          setAlertTitle(t('Account Created'));
          setShowForm(false);
        })
        .catch((err : { message: any; }) => {
          notificationController.error({ message: err.message });
          setLoading(false);
          setAlertMessage(err.message);
          setAlertType("error");
          setAlertTitle(t('Sign Up Failed'));
          setShowForm(true);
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
              {t("Sign Up")}
            </Title>
            <Text type="secondary" style={{ display: "block", textAlign: "center", marginBottom: 24 }}>
              {t("Create a new account to get started")}
            </Text>

            {alertMessage && (
                <Alert
                  message={alertTitle}
                  description={
                    alertType === "success" ? (
                      <span>
                        {alertMessage}{"  "}
                        <br />
                        <Link to="/login" style={{ color: "#18216d", fontWeight: 500 }}>
                          {t("Login to your account")}
                        </Link>
                      </span>
                    ) : (
                      alertMessage
                    )
                  }
                  type={alertType}
                  showIcon
                  style={{ marginBottom: '10px' }}
                />
              )}
            <Form layout="vertical" onFinish={handleSubmit}>
              <Form.Item
                label={t("First Name")}
                name="firstName"
                rules={[{ required: true, message: t("Please input your first name!") }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: "#129990" }} />}
                  placeholder={t("First Name")}
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label={t("Last Name")}
                name="lastName"
                rules={[{ required: true, message: t("Please input your last name!") }]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: "#129990" }} />}
                  placeholder={t("Last Name")}
                  size="large"
                />
              </Form.Item>
              <Form.Item
                label={t("Email")}
                name="email"
                rules={[
                  { required: true, message: t("Please input your email!") },
                  { type: "email", message: t("Please enter a valid email!") },
                ]}
              >
                <Input
                  prefix={<MailOutlined style={{ color: "#129990" }} />}
                  placeholder={t("Email")}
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
              <Form.Item
                label={t("Confirm Password")}
                name="confirmPassword"
                dependencies={['password']}
                rules={[
                  { required: true, message: t("Please confirm your password!") },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('password') === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error(t("Passwords do not match!")));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: "#129990" }} />}
                  placeholder={t("Confirm Password")}
                  size="large"
                />
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  loading={loading}
                  style={{
                    background: "linear-gradient(90deg, #129990 60%, #0e7c6b 100%)",
                    border: "none",
                    fontWeight: 600,
                    letterSpacing: 1,
                  }}
                >
                  {t("Register")}
                </Button>
              </Form.Item>
              <div style={{ textAlign: "center" }}>
                <Text type="secondary">{t("Already have an account?")} </Text>
                <Button
                  type="link"
                  style={{ color: "#129990", padding: 0 }}
                  onClick={() => navigate("/login")}
                >
                  {t("Log In")}
                </Button>
              </div>
            </Form>
          </Card>}
       />
  );
};

export default RegisterPage;