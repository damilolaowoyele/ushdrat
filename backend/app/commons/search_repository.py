from app import extensions

DATASET_INDEX = "datasets"
CHART_INDEX = "charts"
DASHBOARD_INDEX = "dashboards"

ALL_INDICES = [DATASET_INDEX, CHART_INDEX, DASHBOARD_INDEX]

def create_index(index_name: str, mappings: dict = None):
    """Create a new index with optional mappings."""
    if mappings:
        return extensions.es.indices.create(index=index_name, body={"mappings": mappings})
    return extensions.es.indices.create(index=index_name)

def delete_index(index_name: str):
    """Delete a given index."""
    return extensions.es.indices.delete(index=index_name)

def add_document(index_name: str, doc_id: str, body: dict):
    """Add or update a document in a given index."""
    return extensions.es.index(index=index_name, id=doc_id, body=body)

def update_document(index_name: str, doc_id: str, body: dict):
    """Update a document in a given index."""
    return extensions.es.update(index=index_name, id=doc_id, body={"doc": body})


def search_documents(index_name: str, query: str, fields: list[str]):
    """Search a given index using multi_match across given fields."""
    res = extensions.es.search(
        index=index_name,
        body={
            "query": {
                "multi_match": {
                    "query": query,
                    "fields": fields
                }
            }
        }
    )
    return [hit["_source"] for hit in res["hits"]["hits"]]