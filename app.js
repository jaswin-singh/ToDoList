const express = require("express");
const bodyParser = require("body-parser");
const ejs = require('ejs');
const mongoose = require('mongoose');

const app = express();

app.use(bodyParser.urlencoded({
  extended: true
}));
app.use(express.static("public"));

const makeid = (length) => {
  var result = '';
  var characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
  var charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
}

/**
 * Setting up connection 
 * 
 * Last name is database name in mongoDB.
 * 
 */


mongoose.connect('mongodb+srv://Admin-Jaswin:jaswinSingh6326@cluster0.ksqmn.mongodb.net/todolistDB', {
  useNewUrlParser: true,
  useFindAndModify: false,
  useUnifiedTopology: true
});



// mongoose.connect('mongodb://localhost:27017/todolistDB', {
//   useNewUrlParser: true,
//   useFindAndModify: false,
//   useUnifiedTopology: true
// });


/**
 * Whats your schema will look (Basically defination).
 * 
 */
const itemSchema = mongoose.Schema({
  listName: String,
  item: [{
    task: String
  }]
});

// const itemSchema = {
//   listName: String,
//   item: Array({
//     task: String
//   })
// };

/**
 * This create a collection in DB with name "todoitemList" and pass the schema define above.
 * 
 */
const itemModel = mongoose.model('todoitemList', itemSchema);

/**
 * Creating default item with help of schema defined above.
 *  
 *  
 */
const item1 = new itemModel({
  listName: "Hello there",
});

const item2 = new itemModel({
  listName: "Add your item in todo list",
});

const defaultItems = [item1, item2];

/**
 * Inserting deafault items in Collection or model.
 * 
 * (No need for that in real world)
 */

// itemModel.insertMany(defaultItems, (err) => {
//   if (err) {
//     console.log(err);
//   } else {
//     console.log("Successfully added default items");
//   }
// });

/**
 * set the view engine to ejs template
 * 
 * create view folder and add the file to send in render();
 */
app.set("view engine", "ejs");

// app.get('/favicon.ico', (req, res) => res.status(204));

// app.use('/book.jpg', express.static('images/book.jpg'));

app.get('/', (req, res) => {
  res.redirect('/' + makeid(30))
});

app.get("/:listId", async (req, res) => {
  const listId = req.params.listId;
  if (listId.length !== 30) {
    res.redirect('/' + makeid(30))
  }

  var days = new Date();
  var options = {
    day: 'numeric',
    weekday: 'long',
    month: 'short'
  };
  var day = days.toLocaleDateString("en-US", options)

  await itemModel.find({
      listName: listId
    }).exec()
    .then((result) => {
      if (result) {

        /**
         * @param todo template name
         * 
         * @param object variable used in template and day value to be assigned
         * 
         */
        res.render("todo", {
          variable: day,
          items: result,
          listId: listId
        });
      }
    })
});


app.post("/:listId", async (req, res) => {

  const item = req.body.item;
  let check = req.body.checkList;
  const listId = req.body.listName;
  const listIdDeletion = req.body.listIdDeletion;

  if (check && listIdDeletion) {
    await itemModel.findOneAndUpdate({
        listName: listIdDeletion
      }, {
        $pull: {
          item: {
            _id: check
          }
        }
      }).exec()
      .then( async (outerQuery) => {
        const listLength = outerQuery.item.length;
        const listId = outerQuery.id;
        if (listLength == 1) {
          await itemModel.findByIdAndDelete(listId, (err) => {
            if (err) {
              console.log("Error while deleting list " + err);
            } else {
              console.log("successfull delete of list");
            }
          });
        }
        // return true;
      })
      res.redirect("/" + listIdDeletion);

  }



  /**
   * Packing the data as per schema defined in model above
   */

  if (item) {

    itemModel.findOne({
      listName: listId
    }, async (err, docs) => {

      if (!err && docs) {

        docs.item.push({
          task: item
        });
        await docs.save();

      } else if (!err && !docs) {

        const it = new itemModel({
          listName: listId,
          item: [{
            task: item,
          }]
        });
        await itemModel(it).save();
      }

      res.redirect("/" + listId);
    });

  }


});

app.listen(process.env.PORT || 3000, "0.0.0.0",() => {
  console.log("Server Started");
})