// import bcryptjs from "bcryptjs";
// import crypto from "crypto";

// import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js";
// import {
//   sendPasswordResetEmail,
//   sendResetSuccessEmail,
//   sendVerificationEmail,
//   sendWelcomeEmail,
//   contactUsEmail,
//   sendCopyOfContactUsEmailToUser,
// } from "../nodemailer/emails.js";
// import { User } from "../models/user.model.js";
// export const signup = async (req, res) => {
//   const { email, password, name } = req.body;

//   try {
//     if (!email || !password || !name) {
//       throw new Error("All fields are required");
//     }

//     const userAlreadyExists = await User.findOne({ email });
//     console.log("userAlreadyExists", userAlreadyExists);


//     if (userAlreadyExists) {
//       const verificationstatus = userAlreadyExists.isVerified;

//       if (verificationstatus) {
//         return res
//           .status(400)
//           .json({ success: false, message: "User already exists" });
//       }

   
//       const hashedPassword = await bcryptjs.hash(password, 10);
//       const verificationToken = Math.floor(
//         100000 + Math.random() * 900000
//       ).toString();

//       userAlreadyExists.name = name;
//       userAlreadyExists.verificationToken = verificationToken;
//       userAlreadyExists.verificationTokenExpiresAt =
//         Date.now() + 24 * 60 * 60 * 1000; 
//       userAlreadyExists.password = hashedPassword;

//       await userAlreadyExists.save();

//       await sendVerificationEmail(userAlreadyExists.email, verificationToken);

//       return res.status(201).json({
//         success: true,
//         message: "User updated and verification email sent successfully",
//         user: {
//           ...userAlreadyExists._doc,
//           password: undefined,
//         },
//       });
//     }

//     const hashedPassword = await bcryptjs.hash(password, 10);
//     const verificationToken = Math.floor(
//       100000 + Math.random() * 900000
//     ).toString();

//     const user = new User({
//       email,
//       password: hashedPassword,
//       name,
//       verificationToken,
//       verificationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000, 
//     });

//     await user.save();

//     generateTokenAndSetCookie(res, user._id);

//     await sendVerificationEmail(user.email, verificationToken);

//     res.status(201).json({
//       success: true,
//       message: "User created successfully",
//       user: {
//         ...user._doc,
//         password: undefined,
//       },
//     });
//   } catch (error) {
//     console.error("Signup error:", error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

// export const verifyEmail = async (req, res) => {
//   const { code } = req.body;
//   try {
//     const user = await User.findOne({
//       verificationToken: code,
//       verificationTokenExpiresAt: { $gt: Date.now() },
//     });

//     if (!user) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid or expired verification code",
//       });
//     }

//     user.isVerified = true;
//     user.verificationToken = undefined;
//     user.verificationTokenExpiresAt = undefined;
//     await user.save();

//     await sendWelcomeEmail(user.email, user.name);

//     res.status(200).json({
//       success: true,
//       message: "Email verified successfully",
//       user: {
//         ...user._doc,
//         password: undefined,
//       },
//     });
//   } catch (error) {
//     console.log("error in verifyEmail ", error);
//     res.status(500).json({ success: false, message: "Server error" });
//   }
// };

// export const login = async (req, res) => {
//   const { email, password } = req.body;
//   try {
//     const user = await User.findOne({ email });
//     if (!user) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid credentials" });
//     }
//     const isPasswordValid = await bcryptjs.compare(password, user.password);
//     if (!isPasswordValid) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid credentials" });
//     }

//     const token =generateTokenAndSetCookie(res, user._id);

//     user.lastLogin = new Date();
//     await user.save();
//     console.log("login");
//     res.status(200).json({
//       success: true,
//       message: "Logged in successfully",
//       token,
//       user: {
//         ...user._doc,
//         password: undefined,
//       },
//     });
//   } catch (error) {
//     console.log("Error in login ", error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// };
// export const logout = async (req, res) => {
//   res.clearCookie("token", {
//     httpOnly: true,
//     secure: process.env.NODE_ENV === "production", // required for HTTPS
//     sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax", // must match how token was set
//     path: "/", // important to match cookie path if it was set
//   });

//   return res.status(200).json({
//     success: true,
//     message: "Logged out successfully",
//   });
// };

// // export const logout = async (req, res) => {
// //   res.clearCookie("token");
// //   res.status(200).json({ success: true, message: "Logged out successfully" });
// // };

// export const forgotPassword = async (req, res) => {
//   const { email } = req.body;
//   try {
//     const user = await User.findOne({ email });

//     if (!user) {
//       return res
//         .status(400)
//         .json({ success: false, message: "User not found" });
//     }

  
//     const resetToken = crypto.randomBytes(20).toString("hex");
//     const resetTokenExpiresAt = Date.now() + 1 * 60 * 60 * 1000; 

//     user.resetPasswordToken = resetToken;
//     user.resetPasswordExpiresAt = resetTokenExpiresAt;

//     await user.save();


//     await sendPasswordResetEmail(
//       user.email,
//       `${process.env.CLIENT_URL}/reset-password/${resetToken}`
//     );

//     res.status(200).json({
//       success: true,
//       message: "Password reset link sent to your email",
//     });
//   } catch (error) {
//     console.log("Error in forgotPassword ", error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

// export const resetPassword = async (req, res) => {
//   try {
//     const { token } = req.params;
//     const { password } = req.body;

//     const user = await User.findOne({
//       resetPasswordToken: token,
//       resetPasswordExpiresAt: { $gt: Date.now() },
//     });

//     if (!user) {
//       return res
//         .status(400)
//         .json({ success: false, message: "Invalid or expired reset token" });
//     }


//     const hashedPassword = await bcryptjs.hash(password, 10);

//     user.password = hashedPassword;
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpiresAt = undefined;
//     await user.save();

//     await sendResetSuccessEmail(user.email);

//     res
//       .status(200)
//       .json({ success: true, message: "Password reset successful" });
//   } catch (error) {
//     console.log("Error in resetPassword ", error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

// export const checkAuth = async (req, res) => {
//   try {
//     const user = await User.findById(req.userId).select("-password");
//     if (!user) {
//       return res
//         .status(400)
//         .json({ success: false, message: "User not found" });
//     }

//     res.status(200).json({ success: true, user });
//   } catch (error) {
//     console.log("Error in checkAuth ", error);
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

// export const resendVerificationCode = async (req, res) => {
//   const { email } = req.body;

//   try {
//     const user = await User.findOne({ email });
//     console.log("user", user);
//     if (!user) {
//       return res
//         .status(400)
//         .json({ success: false, message: "User not found" });
//     }
//     const verificationToken = Math.floor(
//       100000 + Math.random() * 900000
//     ).toString();
//     user.verificationToken = verificationToken;
//     user.verificationTokenExpiresAt = Date.now() + 24 * 60 * 60 * 1000; 
//     await user.save();
//     await sendVerificationEmail(user.email, verificationToken);

//     res.status(201).json({
//       success: true,
//       message: "User created successfully",
//       user: {
//         ...user._doc,
//         password: undefined,
//       },
//     });
//   } catch (error) {
//     res.status(400).json({ success: false, message: error.message });
//   }
// };

// export const contactUs = async (req, res) => {
//   const { email, name, message } = req.body;

//   try {
//     await contactUsEmail(email, name, message);
//     await sendCopyOfContactUsEmailToUser(email, name, message);
//     res.status(200).json({
//       success: true,
//       message: "Query sent successfully",
//       user: { name, email, message },
//     });
//   } catch (error) {
//     console.error("Error sending query", error);
//     res.status(500).json({ message: `Error sending query: ${error.message}` });
//   }
// };



import bcryptjs from "bcryptjs";
import crypto from "crypto";

import { generateTokenAndSetCookie } from "../utils/generateTokenAndSetCookie.js";
import {
  sendPasswordResetEmail,
  sendResetSuccessEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
  contactUsEmail,
  sendCopyOfContactUsEmailToUser,
} from "../nodemailer/emails.js";
import { User } from "../models/user.model.js";

const OTP_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes (matches email template)

const generateOTP = () => crypto.randomInt(100000, 1000000).toString();

const sanitizeUser = (user) => {
  const {
    password,
    verificationToken,
    verificationTokenExpiresAt,
    resetPasswordToken,
    resetPasswordExpiresAt,
    ...safeUser
  } = user._doc;
  return safeUser;
};

export const signup = async (req, res) => {
  const { email, password, name } = req.body;

  try {
    if (!email || !password || !name) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser && existingUser.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcryptjs.hash(password, 10);
    const verificationToken = generateOTP();
    const verificationTokenExpiresAt = Date.now() + OTP_EXPIRY_MS;

    let user;
    if (existingUser) {
      existingUser.name = name;
      existingUser.password = hashedPassword;
      existingUser.verificationToken = verificationToken;
      existingUser.verificationTokenExpiresAt = verificationTokenExpiresAt;
      user = await existingUser.save();
    } else {
      user = new User({
        email,
        password: hashedPassword,
        name,
        verificationToken,
        verificationTokenExpiresAt,
      });
      await user.save();
    }

    await sendVerificationEmail(user.email, verificationToken);
    generateTokenAndSetCookie(res, user._id);

    return res.status(201).json({
      success: true,
      message: existingUser
        ? "User updated and verification email sent successfully"
        : "User created and verification email sent successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  const { code } = req.body;

  try {
    if (!code) {
      return res
        .status(400)
        .json({ success: false, message: "Verification code is required" });
    }

    const user = await User.findOne({
      verificationToken: code,
      verificationTokenExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code",
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiresAt = undefined;
    await user.save();

    try {
      await sendWelcomeEmail(user.email, user.name);
    } catch (emailErr) {
      console.error("Welcome email failed (user still verified):", emailErr);
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error in verifyEmail:", error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    const isPasswordValid = await bcryptjs.compare(password, user.password);
    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid credentials" });
    }

    const token = generateTokenAndSetCookie(res, user._id);

    user.lastLogin = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Logged in successfully",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error in login:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    const resetToken = crypto.randomBytes(20).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpiresAt = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    await sendPasswordResetEmail(
      user.email,
      `${process.env.CLIENT_URL}/reset-password/${resetToken}`
    );

    return res.status(200).json({
      success: true,
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res
        .status(400)
        .json({ success: false, message: "New password is required" });
    }

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired reset token" });
    }

    user.password = await bcryptjs.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiresAt = undefined;
    await user.save();

    try {
      await sendResetSuccessEmail(user.email);
    } catch (emailErr) {
      console.error("Reset success email failed:", emailErr);
    }

    return res
      .status(200)
      .json({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error("Error in resetPassword:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const checkAuth = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select(
      "-password -verificationToken -verificationTokenExpiresAt -resetPasswordToken -resetPasswordExpiresAt"
    );
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    return res.status(200).json({ success: true, user });
  } catch (error) {
    console.error("Error in checkAuth:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const resendVerificationCode = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({ success: false, message: "User not found" });
    }

    if (user.isVerified) {
      return res
        .status(400)
        .json({ success: false, message: "Email is already verified" });
    }

    const verificationToken = generateOTP();
    user.verificationToken = verificationToken;
    user.verificationTokenExpiresAt = Date.now() + OTP_EXPIRY_MS;
    await user.save();

    await sendVerificationEmail(user.email, verificationToken);

    return res.status(200).json({
      success: true,
      message: "Verification code resent successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Error in resendVerificationCode:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

export const contactUs = async (req, res) => {
  const { email, name, message } = req.body;

  try {
    if (!email || !name || !message) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    await Promise.all([
      contactUsEmail(email, name, message),
      sendCopyOfContactUsEmailToUser(email, name, message),
    ]);

    return res.status(200).json({
      success: true,
      message: "Query sent successfully",
      user: { name, email, message },
    });
  } catch (error) {
    console.error("Error sending query:", error);
    return res
      .status(500)
      .json({ success: false, message: `Error sending query: ${error.message}` });
  }
};
