import { Row, Col, Card, Input, Button, Space, Spin, Alert } from "antd";
import { lazy, useState } from "react";
import { notificationController } from "../controllers/notificationController";
import  {resetPassword} from "../api/auth.api";
import { LoadingOutlined } from '@ant-design/icons';
import { ContactContainer, FormGroup, ButtonContainer, CustomNavLink } from "../styles/auth_styles";
import { useParams } from 'react-router-dom';
import { useTranslation } from "react-i18next";

  const CardTitle = lazy(() => import('../components/CardTitle'));

const ForgotPassword = () => {
 //^4.24.14


  // get the token from the URL
  const { token } = useParams<{ token: string }>();

  
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [showForm, setShowForm] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation();
  
  const handlePasswordChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setPassword(e.target.value);
  };


  const handleRepeatPasswordChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setRepeatPassword(e.target.value);
  };


  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password && repeatPassword) {
      // Handle form submission
      console.log("Form submitted successfully!");

    } else {
      console.log("Form validation failed.");
    }

    const values = {
      password: password,
      confirmPassword: repeatPassword,
      token: token ?? '', // Ensure token is always a string
    };

    setLoading(true);
    resetPassword(values).then((response: any) => {
      if (response && response.message) {
        notificationController.success({ message: response.message });
        setShowForm(false);
        // history.push('/reset-password');
      }
      setLoading(false);
    }).catch((error) => {
      notificationController.error({ message: error.message });
      setError(error.message);
      setLoading(false);
    });


  };

  return (
    <ContactContainer>
      <Row justify="space-between" align="middle">
    
        <Col span={8} offset={8}>
        <Card
          title={<CardTitle title={t("Reset Your Password")} />}>
            {showForm && (

            <FormGroup autoComplete="off" onSubmit={handleSubmit}>
              {error && (
                <Alert
                  message={error}
                  type="error"
                  showIcon
                  style={{ marginBottom: '20px' }}
                />
              )}
              <Col span={24}>
                <Input
                  type="password"
                  name={t("Password")}
                  placeholder={t("Your password")}
                  size="large"
                  onChange={handlePasswordChange}
                />
              </Col>

              <Col span={24} style={{ marginTop: '20px'}}>
                <Input
                  type="password"
                  name={t("Confirm password")}
                  placeholder={t("Confirm password")}
                  size="large"
                  onChange={handleRepeatPasswordChange}
                />
              </Col>
              <Col span={24}>
              <Row style={{ marginTop: '20px'}}>
              <Col span={12}>
              <div style={{ paddingTop: '15px',paddingLeft: '5px'}}>
              <CustomNavLink to={'/login'}>Login</CustomNavLink></div> </Col>
      <Col span={10} offset={2}>
      <ButtonContainer>
                {/* <Button name="submit">{t("Submit")}</Button> */}
                <Button disabled={loading} size='large' htmlType="submit" style={{ backgroundColor: '#18216d', borderColor: '#18216d', width: '200px', color: '#ffffff', borderRadius: '5px', marginTop: '5px' }}>
                    <Space><span>{t('Reset password')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                    <br/>
               

               
              </ButtonContainer>
              </Col>
              </Row>
              </Col>
      

            </FormGroup>
            )}

            {!showForm && (

                   <Alert
      message="Password reset successful!"
      description="Your password has been reset successfully. You can now log in with your new password."
      type="success"
      showIcon
    />

                
              )}
            </Card>
        </Col>
      </Row>
      <ButtonContainer style={{ paddingTop: '20px',paddingLeft: '5px'}}>
     
      </ButtonContainer>
      {/* <ButtonContainer>
        <Btn name="logout" onClick={logout}>
          {t("Logout")}
        </Btn>
        </ButtonContainer> */}
    </ContactContainer>
  );
};

export default ForgotPassword;
