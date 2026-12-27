# Network 101 · English script

English reading edition of the final captions. The film is narrated in Mandarin. Times mark the beginning of each chapter.

## 01 · A packet’s journey · 0:00

How far does a message travel? One tap and your friend's phone lights up. Where did it go in that split second? Let's follow a packet on its journey. How does the internet actually work?

The internet links countless networks together. Your home and your office can each have a network. A photo is often divided into smaller pieces and sent across the network in packets. Think of each packet as an addressed envelope.

When you open a page, your browser is the client making a request. The server receives the request and supplies the content. But where do we send that first letter?

## 02 · IP addresses and ports · 0:39

Picture the network as a city. Think of its hotels as connected devices. You're the courier. Find building ten. On a network, the equivalent clue is an IP address.

More precisely, the address identifies a network interface. One computer might use both a cable and Wi-Fi. Each interface can have an address of its own.

Right hotel. Do you have to knock on every door? The envelope points to the room in the middle. The room number is like a port number.

The 8000 after the address is our destination port. The sender includes a source address and source port. In the reply, source and destination switch places.

The operating system acts like the hotel’s mail clerk. It uses the protocol, addresses and ports to deliver the data. A port doesn’t permanently belong to one program.

## 03 · Local networks and routing · 1:31

Pull back a little. These hotels share a complex. They can exchange mail locally, much like a local area network. On one subnet, packets usually don't need a gateway. What if the recipient lives in the next complex? The parcel first goes through an exit. That exit to other networks is a gateway.

Beyond the gate, the parcel passes through sorting hubs. Replace roads with links and sorting hubs with routers. A router has a routing table. It needn't store the whole path.

It picks the longest matching destination prefix. For the blue complex, the next hop is hub B. Hub B consults its own table and forwards the packet. Hop by hop, the packet reaches its destination.

## 04 · Address translation · 2:14

These familiar addresses belong to Internet Protocol version four. IPv4 uses 32 bits per address. That gives roughly 4.3 billion combinations. Some are reserved for special uses. Phones, laptops, watches. Enough addresses for all of them?

Let the whole complex share one public address. Inside, each building has its own local number. Separate complexes can reuse the same local numbers. Three rooms send mail at the same time. The desk records which building and room each letter came from.

It assigns a distinct external number to each exchange. All three letters leave with the same public address. How do we tell them apart? Look at the three external ports. Replies come back to the public address. The desk looks up each entry and sends the reply to the right room.

This is a common form of network address translation. In this example, both addresses and ports are translated. Some forms of NAT change only the address. Does knowing the address let strangers in?

## 05 · Firewalls and relays · 3:15

Consider two computers. Each has its own private network, like guests in different complexes. Does knowing the public address guarantee delivery to a room? No. The front desk might have no matching entry. There’s also a security checkpoint called a firewall.

It applies rules to decide which traffic gets through. NAT translates addresses. A firewall checks access. Both parties can reach out to a public service. It can help them exchange connection details. When needed, a relay server can forward the data.

## 06 · Peer-to-peer communication · 3:47

If the peers can talk directly, no ongoing relay is needed. This is called peer-to-peer communication. A device's local address can differ from what others see. An address discovery service acts like a mirror. The device asks what the service saw. Which address and port did the message come from?

A coordination service helps the peers share these details. The two peers then try to communicate. On some networks, corresponding mappings form on both sides. A direct path may work if conditions and policies allow.

A direct connection dispenses with the application relay. Ordinary routers still carry the traffic. One such mechanism is UDP hole punching. It neither defeats firewalls nor guarantees a connection. If a direct path fails, a relay can still help.

## 07 · Encryption in transit · 4:33

The letter can get through. What about prying eyes? Say it reads, “See you at nine tomorrow.” Anyone who intercepts the plaintext might read it. Let’s put the letter inside a locked safe. Encryption turns plaintext into ciphertext, like locking the safe.

Without the right key, someone holding the safe would find it very hard to read the message. The recipient decrypts it with the right key to recover the message. The time and size of a packet can still be visible. These details about the exchange are called metadata. Hiding the content may not hide the communication.

## 08 · Key exchange · 5:08

If the devices have never met, where did the key come from? Can they agree on a secret without sending it? Let's try a thought experiment with paint. Both start with the same public color, yellow. One privately adds blue. The other privately adds red.

Now they exchange their mixtures. Each adds their own secret color to the other person’s mixture. Both now have yellow, blue and red. Different order, same color!

An observer saw only the public color and the exchanged mixtures. In this analogy, separating out the secret colors is difficult. That illustrates the idea behind Diffie–Hellman key exchange. Paint is an analogy. Real protocols use mathematics.

With suitable parameters, the forward calculation is easy. Recovering the secret from the public result is hard. The shared secret typically goes through key derivation to produce keys for the conversation.

## 09 · Authentication · 6:07

Even with a shared secret, who is really on the other end? Imagine an impostor in the middle pretending to be each party. The impostor sets up a separate encrypted link with each side. Both legs are encrypted, yet the impostor can read the message. They could even change nine to eleven before passing it on. This is a man-in-the-middle attack.

Secure communication must answer three questions. Can others read it? That’s confidentiality. Can changes be detected? That’s integrity. Who is the other party? That calls for authentication.

In public-key cryptography, a device can hold a related pair of keys. Share the public key and keep the private key safe on the device. For example, a browser checks a website’s certificate and verifies the domain and chain of trust to establish who owns the key.

A website can sign with its private key to prove possession. The browser checks the signature with the verified public key. An impostor without that proof fails verification.

## 10 · Virtual private networks · 7:03

Some people associate VPNs with bypassing internet restrictions. A VPN is not inherently a tool for bypassing internet restrictions. VPN stands for virtual private network. It builds a logical private network over existing infrastructure. Whether it uses encryption depends on the design.

Imagine looking up a restricted campus document. Inside the library, it opens just fine. At home the same link stops working. Why? The server accepts requests only from certain networks or users.

The university may offer a campus VPN. In this example, once the student is authenticated, an encrypted tunnel connects the computer to the campus gateway. The student can now reach authorized resources from home.

What's in the tunnel? Let's unpack a packet. Inside are the original data and inner addresses. Both are encrypted and put into a new container here. The outside shows the address at the far end of the tunnel. Wrapping data in layers like this is called encapsulation.

Routers along the path use the outer address to forward the box. Outer addresses, timing and traffic patterns may still be visible. At the campus gateway, the outer wrapper comes off. The gateway verifies and decrypts the packet, then forwards it internally.

In some designs, this node also acts as a network exit, forwarding traffic to other networks. Campus access and remote work are common uses.

In mainland China, using unauthorized channels for international networking may violate applicable laws and regulations. Always comply with applicable local laws and regulations.

Let's return to the original question. A VPN is a networking technology. Bypassing internet restrictions describes a particular action. The two are not the same thing.

## 11 · Choosing a transport · 8:44

The same idea applies to a company. Over an authenticated, encrypted connection, an employee opens a file they’re authorized to use. A missing piece could make the file unreadable.

This is where the Transmission Control Protocol, or TCP, can help. It numbers bytes so the receiver can put the data back in order. Packet two went missing. Three got there first. The receiver acknowledges how far it has received data in order.

The sender can retransmit data it believes was lost. The application gets an ordered byte stream. If the connection can’t recover, the application may get an error.

But imagine you're on a call and you've just laughed. Awkward if the start of the joke arrives much later! Another option is the User Datagram Protocol, or UDP. UDP itself guarantees neither delivery nor order.

An application can decide how to handle loss and delays. Whether to wait or recover data depends on the task.

## 12 · From a name to a page · 9:41

Let's walk through an entire page load. You type a web address into your browser and press Enter. Assume this is a first visit with no useful cache. The memorable name in the address is a domain name. The browser needs network addresses for that name. The Domain Name System acts like a distributed directory.

A resolver looks up the records and returns one or more addresses. The browser chooses one and prepares to contact the server. This time, let’s follow a secure connection over TCP. A three-way handshake establishes the TCP connection.

Next comes Transport Layer Security, or TLS. The browser authenticates the server and the two establish session keys. Subsequent traffic is encrypted and protected against tampering.

The browser asks for the home page. These requests and responses follow the Hypertext Transfer Protocol. Protecting those messages with a secure connection gives us HTTPS.

Here the packets pass through the home gateway and NAT. Routers forward them hop by hop to the server. The server returns a status and the home page content. The reply may take a different route.

The browser may request more resources, such as images and styles. Finally, it lays out the text and graphics and paints the page.

That was one common path. HTTP/3 uses a transport protocol called QUIC. QUIC runs over UDP and integrates a secure handshake while providing reliable streams for the web. So secure web browsing doesn’t always require TCP.

## 13 · One packet at a time · 11:19

Remember tapping Send at the start? An address finds the building. A port helps find the room. The front desk remembers where replies should go. Sorting hubs choose the next stop along the way. Locks protect the contents. Authentication identifies the other party.

That journey plays out again and again on countless devices. Together, they make up the internet we use every day. Understand the Internet, One Packet at a Time.
