import Schema from './schema'
import database from '../../database'
import storage from '../../storage'
import Responses from '../../utils/response';
import dbService from '../../database/shared'
import type { SuccessServiceResponse } from '../../utils/response/type';
import type { DataGridResponse } from '../../utils/devextreme/datagrid/type';
import type { ProjectType, ProjectCreateBodyType, ProjectUpdateBodyType, ProjectGetAllQueryType } from './type';

const query = {
    select: `
        SELECT
            p.*,
            json_object('uid', c.uid, 'name', c.name, 'created_at', c.created_at) AS client,
            CASE WHEN p.region_uid IS NOT NULL THEN json_object('uid', r.uid, 'name', r.name, 'created_at', r.created_at) END AS region,
            CASE WHEN p.category_uid IS NOT NULL THEN json_object('uid', cat.uid, 'parent_uid', cat.parent_uid, 'name', cat.name, 'created_at', cat.created_at) END AS category
    `,
    from: `
        FROM projects p
            LEFT JOIN clients c ON p.client_uid = c.uid
            LEFT JOIN regions r ON p.region_uid = r.uid
            LEFT JOIN categories cat ON p.category_uid = cat.uid
    `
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
                ${ query.select }
                ${ query.from }
                WHERE p.uid = ?
            `).bind(uid).first();
            if (!result) throw Responses.service.handler.error("Project not found", 404);
            result.client = JSON.parse(result.client as string);
            result.region = JSON.parse(result.region as string);
            result.category = JSON.parse(result.category as string);
            return Responses.service.handler.success(result as ProjectType);
        } catch (error) {
            if(Responses.schema.data.check(error)) throw error;
            throw Responses.service.handler.error(error);
        }
    },
    
    async getAll(inputs: ProjectGetAllQueryType): Promise<SuccessServiceResponse<DataGridResponse<ProjectType>>> {
        const result = await dbService.getAll<ProjectType>({
            inputs,
            ...query,
            buildConditions: {
                searchText: inputs.searchText,
                filters: inputs.filters,
                columns: {
                    name: { searchText: 'p.name', values: 'p.name' },
                    'client.name': { searchText: 'c.name', values: 'p.client_uid' },
                    // 'region.name': { searchText: 'r.name', values: 'p.region_uid' },
                    // 'category.name': { searchText: 'cat.name', values: 'p.category_uid' },
                    status: { searchText: 'p.status', values: 'p.status' },
                    offer: { searchText: 'p.offer', values: 'p.offer' },
                    total_amount_expensed: { searchText: 'p.total_amount_expensed', values: 'p.total_amount_expensed' },
                    total_amount_received: { searchText: 'p.total_amount_received', values: 'p.total_amount_received' },
                    total_amount_sold: { searchText: 'p.total_amount_sold', values: 'p.total_amount_sold' },
                    created_at: { searchText: 'p.created_at', values: 'p.created_at' }
                },
                excludeColumnsFromSearchText: [...(inputs.excludeColumnsFromSearchText || []), 'status']
            }
        });
        
        result.detail.data = result.detail.data.map((project: any) => {
            return {
                ...project,
                client: JSON.parse(project.client),
                region: JSON.parse(project.region),
                category: JSON.parse(project.category)
            };
        });
        
        return result;
    },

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