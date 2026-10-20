import { Row, Col, Card, Input, Button, Space, Spin, Alert } from "antd";
import { lazy, useState } from "react";
import { notificationController } from "../../controllers/notificationController";
import  {forgotPassword} from "../../api/auth.api";
import { LoadingOutlined } from '@ant-design/icons';
import { ContactContainer, FormGroup, ButtonContainer, CustomNavLink } from "../../styles/auth_styles";
import { useTranslation } from "react-i18next";

const CardTitle = lazy(() => import('../../components/CardTitle'));

const ForgotPassword = () => {
  
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(true);
  const { t } = useTranslation();
  
  const handleUsernameChange = (
    e: React.ChangeEvent<HTMLInputElement> | React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setUsername(e.target.value);
  };



  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (username) {
      // Handle form submission
      console.log("Form submitted successfully!");

    } else {
      console.log("Form validation failed.");
    }

    const values = {
      email: username,
    };

    setLoading(true);
    forgotPassword(values).then((response: any) => {
      if (response && response.message) {
        notificationController.success({ message: response.message });
        setShowForm(false);
        
      }
      setLoading(false);
    }).catch((error) => {
      notificationController.error({ message: error.message });
      setError(error.message);
      setShowForm(true);
      setLoading(false);
    });

    // dispatch(doLogin(values))
    //   .unwrap()
    //   .then(() => history.push('/'))
    //   .catch((err: { message: any; }) => {
    //     notificationController.error({ message: err.message });
    //     setLoading(false);
    //   });
  };

  return (
    <ContactContainer>
      <Row justify="space-between" align="middle">
    
        <Col span={8} offset={8}>
        <Card
          title={<CardTitle title={"Forgot Password"} />}>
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
                  type="text"
                  name="Email"
                  placeholder="Your email address"
                  size="large"
                  onChange={handleUsernameChange}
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
                    <Space><span>{('Reset password')}</span>  {loading && <Spin style={{ color: '#fff'}} indicator={<LoadingOutlined spin />} />}</Space>   
                    </Button>
                    <br/>
                <CustomNavLink  to={'/register'}>{t('Create new account')}</CustomNavLink>

               
              </ButtonContainer>
              </Col>
              </Row>
              </Col>
      

            </FormGroup>
)}
{!showForm && (
  <Alert
      message="Email sent to you successfully"
      description="An email with instructions has been sent to your email address. Please check your inbox and follow the instructions to reset your password."
      type="success"
      showIcon
    />)}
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
