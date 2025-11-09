import {
  GraphQLObjectType,
  GraphQLString,
  GraphQLInt,
  GraphQLNonNull,
} from "graphql";
import type { UserUsecase } from "../../../user/usecase/user.usecase";

// Define the UserType
export const UserType = new GraphQLObjectType({
  name: "User",
  fields: () => ({
    id: { type: new GraphQLNonNull(GraphQLInt) },
    username: { type: new GraphQLNonNull(GraphQLString) },
    email: { type: new GraphQLNonNull(GraphQLString) },
    role: { type: new GraphQLNonNull(GraphQLString) },
    createdAt: { type: new GraphQLNonNull(GraphQLString) },
    updatedAt: { type: new GraphQLNonNull(GraphQLString) },
    deletedAt: { type: GraphQLString },
  }),
});

// Define the AuthResponseType
export const AuthResponseType = new GraphQLObjectType({
  name: "AuthResponse",
  fields: () => ({
    token: { type: new GraphQLNonNull(GraphQLString) },
    user: { type: new GraphQLNonNull(UserType) },
  }),
});

export const createAuthResolvers = (userUsecase: UserUsecase) => ({
  authQueries: {
    userProfile: {
      type: UserType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLInt) },
      },
      resolve: async (parent: any, args: { id: number }) => {
        const user = await userUsecase.getProfile(args.id);
        if (!user) {
          throw new Error("User not found");
        }
        return user;
      },
    },
  },
  authMutations: {
    register: {
      type: AuthResponseType,
      args: {
        username: { type: new GraphQLNonNull(GraphQLString) },
        email: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: async (parent: any, args: any) => {
        return userUsecase.register(args);
      },
    },
    login: {
      type: AuthResponseType,
      args: {
        username: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: new GraphQLNonNull(GraphQLString) },
      },
      resolve: async (parent: any, args: any) => {
        return userUsecase.login(args);
      },
    },
  },
});
