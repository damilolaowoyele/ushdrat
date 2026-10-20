import { lazy } from "react";

const SignUpForm = lazy(() => import("../../components/SignUp"));
const Container = lazy(() => import("../../common/Container"));
const ScrollToTop = lazy(() => import("../../common/ScrollToTop"));


const SignUp = () => {
  return (
    <Container>
      <ScrollToTop />

      <SignUpForm
        title="Create a new account"
        id="signup"
      />
    </Container>
  );
};

export default SignUp;
