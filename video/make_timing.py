import json,sys
words=json.load(open(sys.argv[1]))
keys={"flecha.","surtidor","lado","depósito.","gasolinera.","prestado.","ventanilla."}
out=[];si=0;sent=[{"start":0}]
for i,w in enumerate(words):
    out.append({"text":w["text"],"start":w["start"],"end":w["end"],"si":si,"key":w["text"] in keys and not (w["text"]=="lado" and si==3)})
    if w["text"].endswith(".") and i+1<len(words):
        si+=1; sent.append({"start":words[i+1]["start"]})
dur=words[-1]["end"]+0.9
json.dump({"duration":round(dur,2),"words":out,"sentences":sent},open(sys.argv[2],"w"),ensure_ascii=False,indent=1)
print(len(sent),"frases",dur)
