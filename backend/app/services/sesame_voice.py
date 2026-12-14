# from sesame_ai import SesameAI, SesameWebSocket, TokenManager
# import pyaudio
# import threading
# import time
# import os
# from . import sesame_voice 
# conversation_history = []

# def get_conversation():
#     return conversation_history

# def clear_conversation():
#     global conversation_history
#     conversation_history = []

# def on_text(text):
#     print("[📝 User said]:", text)
#     conversation_history.append(text)
# # Constants
# CHUNK = 1024
# FORMAT = pyaudio.paInt16
# CHANNELS = 1
# RATE = 16000

# # Global control flags and objects
# is_running = False
# ws = None
# mic_stream = None
# speaker_stream = None
# p = pyaudio.PyAudio()

# def capture_microphone():
#     print("Microphone capture started...")
#     global is_running
#     try:
#         while is_running:
#             if ws.is_connected():
#                 data = mic_stream.read(CHUNK, exception_on_overflow=False)
#                 ws.send_audio_data(data)
#             else:
#                 time.sleep(0.1)
#     except Exception as e:
#         print("Microphone error:", e)

# def play_audio():
#     print("Audio playback started...")
#     global is_running
#     try:
#         while is_running:
#             audio_chunk = ws.get_next_audio_chunk(timeout=0.01)
#             if audio_chunk:
#                 speaker_stream.write(audio_chunk)
#     except Exception as e:
#         print("Audio playback error:", e)

# def run_voice_chat():
#     global ws, is_running, mic_stream, speaker_stream, p

#     if not p:
#         p = pyaudio.PyAudio()
#     if os.path.exists("token.json"):
#         os.remove("token.json")
#     # Get authentication token using TokenManager
#     api_client = SesameAI()
#     token_manager = TokenManager(api_client, token_file="token.json")
#     id_token = token_manager.get_valid_token()

#     # Connect to WebSocket (character = "Maya")
#     ws = SesameWebSocket(id_token=id_token, character="Maya")

#     def on_connect():
#         print("Connected to SesameAI!")

#     def on_disconnect():
#         print("Disconnected from SesameAI")

#     ws.set_connect_callback(on_connect)
#     ws.set_disconnect_callback(on_disconnect)
#     ws.set_text_callback(on_text)
#     ws.connect()

#     # Find valid input and output devices
#     def get_available_device(p, is_input=True):
#         for i in range(p.get_device_count()):
#             info = p.get_device_info_by_index(i)
#             if is_input and info.get("maxInputChannels", 0) > 0:
#                 print(f" Using input device: {info['name']}")
#                 return i
#             elif not is_input and info.get("maxOutputChannels", 0) > 0:
#                 print(f"Using output device: {info['name']}")
#                 return i
#         raise OSError(" No valid input/output device found.")
#     input_index = get_available_device(p, is_input=True)
#     output_index = get_available_device(p, is_input=False)

#     # Open audio streams using selected devices
#     mic_stream = p.open(format=FORMAT,
#                         channels=CHANNELS,
#                         rate=RATE,
#                         input=True,
#                         input_device_index=input_index,
#                         frames_per_buffer=CHUNK)

#     speaker_stream = p.open(format=FORMAT,
#                             channels=CHANNELS,
#                             rate=ws.server_sample_rate,
#                             output=True,
#                             output_device_index=output_index)

#     is_running = True

#     # Start threads
#     mic_thread = threading.Thread(target=capture_microphone, daemon=True)
#     playback_thread = threading.Thread(target=play_audio, daemon=True)

#     mic_thread.start()
#     playback_thread.start()



   



# def stop_voice_chat():
#     global is_running, ws, mic_stream, speaker_stream, p
#     is_running = False
#     if ws:
#         ws.disconnect()
#     if mic_stream:
#         mic_stream.stop_stream()
#         mic_stream.close()
#     if speaker_stream:
#         speaker_stream.stop_stream()
#         speaker_stream.close()
#     if p:
#         p.terminate()
#         p = None
#     print("Voice chat stopped.")
