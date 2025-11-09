import { GraphQLSchema, GraphQLObjectType } from "graphql";
import { createAuthResolvers } from "../modules/auth/delivery/graphql/auth.graphql";
import { createTaskResolvers } from "../modules/task/delivery/graphql/task.graphql";
import { UserUsecaseImpl } from "../modules/user/usecase/implementation/user.usecase.impl";
import { UserRepositoryImpl } from "../modules/user/repository/implementation/user.repository.impl";
import { TaskUsecaseImpl } from "../modules/task/usecase/implementation/task.usecase.impl";
import { TaskRepositoryImpl } from "../modules/task/repository/implementation/task.repository.impl";
import { SimpleUnitOfWork } from "../utils/unit-of-work";


// Initialize repositories and usecases
const userRepository = new UserRepositoryImpl();
const userUnitOfWork = new SimpleUnitOfWork(userRepository);
const userUsecase = new UserUsecaseImpl(userUnitOfWork);

const taskRepository = new TaskRepositoryImpl();
const taskUnitOfWork = new SimpleUnitOfWork(taskRepository);
const taskUsecase = new TaskUsecaseImpl(taskUnitOfWork);

// Create resolvers for auth and task modules
const { authQueries, authMutations } = createAuthResolvers(userUsecase);
const { taskQueries, taskMutations } = createTaskResolvers(taskUsecase);

// Combine all queries
const RootQuery = new GraphQLObjectType({
  name: "RootQuery",
  fields: {
    ...authQueries,
    ...taskQueries,
  },
});

// Combine all mutations
const RootMutation = new GraphQLObjectType({
  name: "RootMutation",
  fields: {
    ...authMutations,
    ...taskMutations,
  },
});

export const schema = new GraphQLSchema({
  query: RootQuery,
  mutation: RootMutation,
});
