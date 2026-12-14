# from fastapi import APIRouter, BackgroundTasks
# from app.services.sesame_voice import run_voice_chat, stop_voice_chat, get_conversation, clear_conversation

# router = APIRouter()
    
# @router.post("/start")
# async def start_voice_chat(background_tasks: BackgroundTasks):
#     clear_conversation()
#     background_tasks.add_task(run_voice_chat)
#     return {"message": "Voice chat started"}

# @router.post("/stop")
# async def stop_voice():
#     stop_voice_chat()
#     conversation = get_conversation()
#     print("\n[🧠 Full Conversation]")
#     for line in conversation:
#         print("•", line)

#     # (Optional) you can send the entire conversation to GPT-4 here

#     return {"message": "Voice chat stopped", "conversation": conversation}
