import { MongoClient } from 'mongodb';

const uri = 'mongodb+srv://gabistamatov:test123@cluster0.zvezjjz.mongodb.net/?appName=Cluster0';

let client;
let clientPromise;

if (!global._mongoClientPromise) {
  client = new MongoClient(uri);
  global._mongoClientPromise = client.connect();
}

clientPromise = global._mongoClientPromise;

export async function getDb() {
  const client = await clientPromise;
  return client.db('McDonalds');
}
