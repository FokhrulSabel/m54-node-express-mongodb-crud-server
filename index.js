require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

//resource location
// const uri =
  // "mongodb+srv://simpleDBUser:Bgh2jj8kJRaYAW8A@firstdb.egqdlgn.mongodb.net/?appName=firstdb";

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@firstdb.egqdlgn.mongodb.net/?appName=firstdb`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

app.get("/", (req, res) => {
  res.send("simple curd operation server is running");
});

async function run() {
  try {
    await client.connect();

    const usersDB = client.db("usersDB");
    const usersCollection = usersDB.collection("users");

    // read or get api
    app.get('/users', async(req,res)=>{
      const cursor = usersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    })

    // get single user
    app.get('/users/:id',async (req,res)=>{
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await usersCollection.findOne(query);
      res.send(result);
    })

    // add database related apis here
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      // console.log("New User:", newUser);
      const result = await usersCollection.insertOne(newUser);
      res.send(result);
    });

    // update api
    app.patch('/users/:id', async (req, res)=> {
      const id = req.params.id;
      const updatedUser = req.body;
      const query = {_id: new ObjectId(id)}
      const update = {
        $set: {
          name: updatedUser.name,
          email: updatedUser.email
        }
      }
      const options = {}
      const result = await usersCollection.updateOne(query, update, options);
      res.send(result);
    })

    // delete api
    app.delete('/users/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await usersCollection.deleteOne(query);
      res.send(result);
    })

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
    
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
    console.log(`SImple Crud server is running on port ${port}`);
})
