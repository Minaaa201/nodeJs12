import Product from "../models/Product.js";        // Импорт Mongoose-модели Product (схема коллекции products)
import fileService from "../services/fileService.js"; // Импорт сервиса для работы с файлами (сохранение картинок)

class ProductController {                          // Класс-контроллер: набор методов-обработчиков для товаров


  // ===================== ПОЛУЧИТЬ ВСЕ ТОВАРЫ =====================
  async getAll(req , res) {                        // GET /products — вернуть список всех товаров
    const products = await Product.find()          // Product.find() без условий → все документы из коллекции

    res.json(products)                             // Отправляем массив товаров клиенту в JSON (статус 200 по умолчанию)
  }


  // ===================== ПОЛУЧИТЬ ОДИН ТОВАР ПО ID =====================
  async getOne(req , res){                         // GET /products/:id — вернуть один товар
      const {id} = req.params                      // Достаём id из URL-параметров (например, /products/64f...)
      const product = await Product.findById(id)   // Ищем документ по _id; вернёт null, если не найден
      res.json(product)                            // Отправляем найденный товар (или null) клиенту

      
  }


  // ===================== СОЗДАТЬ НОВЫЙ ТОВАР =====================
  async CreateProduct(req, res) {                  // POST /products — создать товар (обычно multipart/form-data из-за файлов)
    try {                                          // try/catch — чтобы поймать любые ошибки (валидация, БД, файлы)
      // Деструктуризация: достаём все текстовые поля из тела запроса.
      // ВАЖНО: при multipart/form-data все значения приходят СТРОКАМИ (price, quantity — тоже строки!)
      const {brand,model,title,description,price,quantity,storage,color,screen,camera,battery,os,cpu,ram} = req.body;
      // создаем массив для путей картинок
      let imagesPath = []                          // Сюда будем складывать результаты сохранения файлов (пути/имена)
      if(req.files && req.files.images){           // Проверяем: есть ли вообще загруженные файлы и поле именно "images"
        // req.files.images может быть объектом (1 файл) или массивом (несколько).
        // Приводим к массиву, чтобы дальше всегда работать единообразно:
        const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images]

        // files.forEach(file => {
        //   let checkFile = fileService.saveFile(file)  // ЗАКОММЕНТИРОВАНО: forEach НЕ ждёт await —
        //   imagesPath.push(checkFile)                  // в массив попали бы промисы, а не реальные пути. Баг!
        // });
        
        for(const file of files){                  // for...of + await = ПОСЛЕДОВАТЕЛЬНОЕ сохранение файлов
          let checkFile = await fileService.saveFile(file) // Ждём, пока файл реально сохранится, получаем путь/имя
          imagesPath.push(checkFile)               // Кладём результат в массив путей
        }
      }
      console.log(imagesPath, 333338738739873879); // Отладочный лог: массив путей + случайное число (метка в консоли)
      
      const newProduct = await Product.create({    // Создаём документ в БД и ждём результата
        brand,model,title,description,price,quantity,storage,color , // Сокращённая запись: brand: brand и т.д.
        specs: {                                   // Характеристики кладём во ВЛОЖЕННЫЙ объект specs
            screen,camera,battery,os,cpu,ram       // Сокращённая запись полей внутри specs
        }, images: imagesPath                      // Массив сохранённых путей к картинкам
      } )

      res.status(200).json(newProduct)             // Отправляем созданный товар клиенту со статусом 200
                                                    // (обычно для создания используют 201, но это твой код — не меняю)
    } catch (err) {                                // Ловим любую ошибку из блока try
        res.status(500).json("Ошибка при добавлении товара: " + err) // Возвращаем 500 и текст ошибки строкой
    }
  }
}


export default new ProductController();            // Экспортируем ЕДИНСТВЕННЫЙ экземпляр контроллера (синглтон)