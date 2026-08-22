import { t } from "elysia";
import DataGridSchema from "../../utils/devextreme/datagrid/schema";

const createBody = t.Object({
    name: t.String({ minLength: 1, maxLength: 50 }),
    contact: t.Optional(t.Union([ t.Null(), t.Literal(""), t.String({ minLength: 3, maxLength: 255 }) ])),
    address: t.Optional(t.Union([ t.Null(), t.Literal(""), t.String({ minLength: 3, maxLength: 255 }) ]))
});

const client = t.Object({
    uid: t.String(),
    ...createBody.properties,
    total_projects: t.Number(),
    created_at: t.String({ format: "date-time" })
});

const getParams = t.Object({
    uid: client.properties.uid
});

const updateBody = t.Object({
    uid: client.properties.uid,
    name: client.properties.name,
    contact: client.properties.contact,
    address: client.properties.address
});

export default { 
    data: {
        value: client
    },
    create: {
        validation: {
            permission: 'clients.create',
            body: createBody
        }
    },
    get: {
        validation: {
            permission: 'clients.access',
            params: getParams
        }
    },
    getAll: {
        validation: {
            permission: 'clients.access',
            query: DataGridSchema.data
        }
    },
    update: {
        validation: {
            permission: 'clients.update',
            body: updateBody
        }
    }
};