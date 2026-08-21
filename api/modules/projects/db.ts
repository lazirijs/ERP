import Schema from './schema'
import database from '../../database'
import storage from '../../storage'
import Responses from '../../utils/response';
import dbService from '../../database/shared'
import type { SuccessServiceResponse } from '../../utils/response/type';
import type { DataGridResponse } from '../../utils/devextreme/datagrid/type';
import type { ProjectType, ProjectCreateBodyType, ProjectUpdateBodyType, ProjectGetAllQueryType, ProjectRowType } from './type';

const query = {
    select: '*',
    from: {
        table: 'projects',
        alias: 'p',
        joins: [{
            table: 'LEFT JOIN clients c ON p.client_uid = c.uid',
            column: "json_object('uid', c.uid, 'name', c.name, 'created_at', c.created_at) AS client"
        }]
    },
}

export default {
    async create(inputs: ProjectCreateBodyType): Promise<SuccessServiceResponse<undefined>> {
        try {
            await database
            .prepare("INSERT INTO projects (name, client_uid, region_uid, category_uid, status, offer, note, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
            .bind(inputs.name, inputs.client_uid, inputs.region_uid || null, inputs.category_uid || null, inputs.status, inputs.offer, inputs.note || null, inputs.description || null)
            .run();
            return Responses.service.handler.success();
        } catch (error) {
            throw Responses.service.handler.error(error);
        }
    },
    
    async getByUid(uid: ProjectType["uid"]): Promise<SuccessServiceResponse<ProjectType>> {
        try {
            const result = await database.prepare(`
                SELECT ${ Array.isArray(query.select) ? query.select.join(", ") : query.select }
                FROM ${ query.from.table } ${ query.from.alias }
                ${ query.from.joins }
                WHERE ${ query.from.alias }.uid = ?
            `).bind(uid).first();
            if (!result) throw Responses.service.handler.error("Project not found", 404);
            result.client = JSON.parse(result.client as string);
            // result.region = JSON.parse(result.region as string);
            // result.category = JSON.parse(result.category as string);
            return Responses.service.handler.success(result as ProjectType);
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    },
    
    getAll: async (inputs: ProjectGetAllQueryType): Promise<SuccessServiceResponse<DataGridResponse<ProjectType | ProjectRowType>>> => await dbService.getAll<ProjectType | ProjectRowType>({
        inputs,
        ...query,
        columns: [
            'name', 'status', 'offer',
            'total_amount_expensed',
            'total_amount_received',
            'total_amount_sold',
            'created_at'
        ],
        columnsJoin: {
            'client.name': { searchText: 'c.name', values: 'p.client_uid' }
        },
        excludeColumnsFromSearchText: [...(inputs.excludeColumnsFromSearchText ?? []),'status']
    }),

    async update(inputs: ProjectUpdateBodyType): Promise<SuccessServiceResponse<undefined>> {
        try {
            await database
                .prepare("UPDATE projects SET name = ?, client_uid = ?, region_uid = ?, category_uid = ?, status = ?, offer = ?, note = ?, description = ? WHERE uid = ?")
                .bind(inputs.name, inputs.client_uid || null, inputs.region_uid || null, inputs.category_uid || null, inputs.status, inputs.offer ?? 0, inputs.note || null, inputs.description || null, inputs.uid)
                .run();
            return Responses.service.handler.success();
        } catch (error) {
            throw Responses.service.handler.error(error);
        }
    },

    async getDocuments(uid: ProjectType["uid"]): Promise<SuccessServiceResponse<R2Object[]>> {
        try {
            // `include` is required for R2 list() to return customMetadata (original file name)
            const { objects } = await storage.list({ prefix: `projects/${ uid }/`, include: ["customMetadata", "httpMetadata"] });
            return Responses.service.handler.success(objects);
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    },

    async uploadDocument({ uid, file }: { uid: ProjectType["uid"]; file: File }): Promise<SuccessServiceResponse<{ document: string }>> {
        try {
            const extension = file.name.split(".").pop() || "bin";
            const key = `projects/${ uid }/${ crypto.randomUUID() }.${ extension }`;
            await storage.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type }, customMetadata: { fileName: file.name } });
            return Responses.service.handler.success({ document: key });
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    },

    async deleteDocument({ uid, document }: { uid: ProjectType["uid"]; document: string }): Promise<SuccessServiceResponse<undefined>> {
        try {
            if (!document.startsWith(`projects/${ uid }/`)) throw Responses.service.handler.error("Document does not belong to this project", 400);
            await storage.delete(document);
            return Responses.service.handler.success();
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    },
}