import json
import csv
import io
# import boto3
# from datetime import datetime

def lambda_handler(event, context):
    try:
        print("Received event:", json.dumps(event))

        if 'body' in event:
            body = json.loads(event['body']) if isinstance(event['body'], str) else event['body']
            todo_lists = body.get('todoLists', [])
        else:
            todo_lists = event.get('todoLists', [])

        csv_buffer = io.StringIO()
        writer = csv.writer(csv_buffer)

        writer.writerow(["List Name", "Task Title", "Description", "Status", "File Name"])

        for todo_list in todo_lists:
            list_name = todo_list.get('name', '')
            items = todo_list.get('items', [])

            for item in items:
                writer.writerow([
                    list_name,
                    item.get('title', ''),
                    item.get('description', ''),
                    "DONE" if item.get('completed', False) else "PENDING",
                    item.get('fileName', '') or "NO FILE"
                ])

        csv_content = csv_buffer.getvalue()

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "text/csv",
                "Content-Disposition": "attachment; filename=todo_report.csv"
            },
            "body": csv_content
        }

    except Exception as e:
        print("Error:", str(e))
        return {
            "statusCode": 500,
            "body": json.dumps({"error": str(e)})
        }
