import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import validator from "validator";

const typeDefs = `
  type User{
    id: ID!
    name: String!
    email: String!
  }
    
  type Query{
    users(name: String, email: String): [User!]!
  }

  type Mutation{
    addUser(name: String!, email: String!): User!
    deleteUser(id: ID!): User
  }
`;

const users = [];

const resolvers = {
    Query: {
        users: (_, { name, email }) => {
            let result = users;
            if (name){
                result = result.filter(user => user.name.toLowerCase().includes(name.toLowerCase()));
            }
            if (email){
                result = result.filter(user => user.email.toLowerCase().includes(email.toLowerCase()));
            }
            return result;
        }
    },
    Mutation: {
        addUser: (_, { name, email }) => {
           const newUser = {id: String(users.length + 1), name, email};
           if (!validator.isEmail(email)) {
            throw new Error("Invalid email");
           }
           users.push(newUser);
           return newUser;
        },
        deleteUser: (_, { id }) => {
            const userIndex = users.findIndex(user => user.id === id);
            if (userIndex === -1) return null;
            const deletedUser = users[userIndex];
            users.splice(userIndex,  1);
            return deletedUser;
        }
    }
}

const server = new ApolloServer({typeDefs, resolvers});

const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
})

console.log(`Server ready at ${url}`);