// Backend'in döndürdüğü kullanıcı (passwordHash hiçbir zaman gelmez)
export interface User {
  _id: string;
  name: string;
  email: string;
}
