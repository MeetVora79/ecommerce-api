import Joi from "joi"

export const signupSchema = Joi.object({
  username: Joi.string().trim().min(3).required(),

  email: Joi.string().email({
    minDomainSegments: 2,
    tlds: { allow: ['com', 'net'] },
  }).required(),

  password: Joi.string().min(8).required(),

  role: Joi.string().valid("user", "admin").default('user') 
});
