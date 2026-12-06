import { defineAuth } from "@aws-amplify/backend";

// Email and password sign-in with a verification code
export const auth = defineAuth({
  loginWith: {
    email: {
      verificationEmailStyle: "CODE",
      verificationEmailSubject: "Your Founders Diary code",
      verificationEmailBody: (createCode) =>
        `Your Founders Diary verification code is ${createCode()}.`,
    },
  },
});
